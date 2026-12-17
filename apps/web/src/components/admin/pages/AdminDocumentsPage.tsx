"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Copy,
  Download,
  Eye,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  DEFAULT_COMPANY_PROFILE,
  DOC_STATUS_VALUES,
  DOC_TYPE_VALUES,
  calculateDocumentTotals,
  formatHkdFromCents,
  type DocType,
  type DocumentItemInput,
} from "@repo/shared";
import { AdminShell } from "@/components/admin/AdminShell";
import type { ProductDto } from "@/lib/api";
import {
  DOC_PREFILL_STORAGE_KEY,
  adminConvertDocument,
  adminCreateDocument,
  adminDownloadDocumentPdf,
  adminGetDocument,
  adminListDocuments,
  adminListProducts,
  adminReviseDocument,
  adminUpdateDocument,
  adminUpdateDocumentStatus,
  adminUpdateInquiry,
  type DocStatus,
  type DocumentDto,
  type DocumentListItemDto,
  type DocumentPrefillPayload,
  type LineItemType,
} from "@/lib/admin-api";
import { centsToHkdInput, hkdInputToCents } from "@/lib/money";

interface EditableLineItem {
  key: string;
  itemType: LineItemType;
  productId: string;
  description: string;
  dimensionsText: string;
  quantityText: string;
  unit: string;
  unitPriceHkd: string;
}

interface DocumentFormState {
  docType: DocType;
  salesRepName: string;
  issueDate: string;
  customerName: string;
  customerAddress: string;
  siteAddress: string;
  customerAttn: string;
  customerTel: string;
  customerEmail: string;
  discountHkd: string;
  validityTerms: string;
  deliveryTerms: string;
  paymentTerms: string;
  notes: string;
  linkedInquiryId?: string;
}

function makeLineKey(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function defaultLineItem(type: LineItemType = "PRODUCT"): EditableLineItem {
  return {
    key: makeLineKey(),
    itemType: type,
    productId: "",
    description: "",
    dimensionsText: "",
    quantityText: type === "NOTE" ? "" : "1",
    unit: type === "SERVICE" ? "Job." : type === "PRODUCT" ? "no." : "",
    unitPriceHkd: type === "NOTE" ? "" : "0",
  };
}

function emptyDocForm(): DocumentFormState {
  return {
    docType: "QUOTATION",
    salesRepName: "Sam Yu",
    issueDate: new Date().toISOString().slice(0, 10),
    customerName: "",
    customerAddress: "",
    siteAddress: "",
    customerAttn: "",
    customerTel: "",
    customerEmail: "",
    discountHkd: "0",
    validityTerms: DEFAULT_COMPANY_PROFILE.defaultValidityTerms,
    deliveryTerms: DEFAULT_COMPANY_PROFILE.defaultDeliveryTerms,
    paymentTerms: DEFAULT_COMPANY_PROFILE.defaultPaymentTerms,
    notes: "",
  };
}

function toSharedItemInput(
  row: EditableLineItem,
  sortOrder: number,
): DocumentItemInput | null {
  const desc = row.description.trim();
  if (!desc) return null;

  if (row.itemType === "NOTE") {
    return {
      itemType: "NOTE",
      sortOrder,
      description: desc,
      dimensionsText: row.dimensionsText.trim() || null,
    };
  }

  const quantity = Number.parseInt(row.quantityText.trim(), 10);
  const priceCents = hkdInputToCents(row.unitPriceHkd);
  if (!Number.isInteger(quantity) || quantity <= 0 || priceCents === null) {
    return null;
  }

  return {
    itemType: row.itemType,
    sortOrder,
    productId: row.productId.trim() || null,
    description: desc,
    dimensionsText: row.dimensionsText.trim() || null,
    quantity,
    unit: row.unit.trim() || (row.itemType === "SERVICE" ? "Job." : "no."),
    unitPriceCents: priceCents,
  };
}

function getAllowedStatusActions(doc: DocumentDto): DocStatus[] {
  switch (doc.status) {
    case "DRAFT":
      return ["SENT", "VOID"];
    case "SENT":
      return doc.docType === "INVOICE"
        ? ["ACCEPTED", "PAID", "REJECTED", "VOID"]
        : ["ACCEPTED", "REJECTED", "VOID"];
    case "ACCEPTED":
      return doc.docType === "INVOICE" ? ["PAID", "VOID"] : ["VOID"];
    default:
      return [];
  }
}

export default function AdminDocumentsPage() {
  const [docs, setDocs] = useState<DocumentListItemDto[]>([]);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [docTypeFilter, setDocTypeFilter] = useState<DocType | "">("");
  const [statusFilter, setStatusFilter] = useState<DocStatus | "">("");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedDoc, setSelectedDoc] = useState<DocumentDto | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [form, setForm] = useState<DocumentFormState>(emptyDocForm());
  const [items, setItems] = useState<EditableLineItem[]>([defaultLineItem("PRODUCT")]);
  const [saving, setSaving] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [docsRes, productsRes] = await Promise.all([
        adminListDocuments({
          docType: docTypeFilter || undefined,
          status: statusFilter || undefined,
          q: searchQuery.trim() || undefined,
          page: 1,
          pageSize: 50,
        }),
        adminListProducts({ page: 1, pageSize: 100 }),
      ]);
      setDocs(docsRes.items);
      setProducts(productsRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [docTypeFilter, statusFilter, searchQuery]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  // Pick up prefill from Inquiry / AI RFQ parse / ?new=1
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") {
      setEditingDocId(null);
      setForm(emptyDocForm());
      setItems([defaultLineItem("PRODUCT")]);
      setEditorOpen(true);
      return;
    }

    if (params.get("fromPrefill") === "1" || params.get("fromAi") === "1") {
      const raw = window.sessionStorage.getItem(DOC_PREFILL_STORAGE_KEY);
      if (!raw) return;
      try {
        const prefill = JSON.parse(raw) as DocumentPrefillPayload;
        window.sessionStorage.removeItem(DOC_PREFILL_STORAGE_KEY);
        const nextForm = emptyDocForm();
        if (prefill.salesRepName) nextForm.salesRepName = prefill.salesRepName;
        if (prefill.customerName) nextForm.customerName = prefill.customerName;
        if (prefill.customerAddress) nextForm.customerAddress = prefill.customerAddress;
        if (prefill.siteAddress) nextForm.siteAddress = prefill.siteAddress;
        if (prefill.customerAttn) nextForm.customerAttn = prefill.customerAttn;
        if (prefill.customerTel) nextForm.customerTel = prefill.customerTel;
        if (prefill.customerEmail) nextForm.customerEmail = prefill.customerEmail;
        if (prefill.notes) nextForm.notes = prefill.notes;
        if (prefill.inquiryId) nextForm.linkedInquiryId = prefill.inquiryId;

        const nextItems: EditableLineItem[] =
          prefill.items && prefill.items.length > 0
            ? prefill.items.map((it) => ({
                key: makeLineKey(),
                itemType: it.itemType,
                productId: "",
                description: it.description,
                dimensionsText: it.dimensionsText ?? "",
                quantityText:
                  it.itemType === "NOTE" ? "" : String(it.quantity ?? 1),
                unit:
                  it.itemType === "NOTE"
                    ? ""
                    : (it.unit ?? (it.itemType === "SERVICE" ? "Job." : "no.")),
                unitPriceHkd:
                  it.itemType === "NOTE"
                    ? ""
                    : centsToHkdInput(it.unitPriceCents ?? 0),
              }))
            : [defaultLineItem("PRODUCT")];

        setEditingDocId(null);
        setForm(nextForm);
        setItems(nextItems);
        setEditorOpen(true);
        setNotice("已載入預填資料，請確認明細與 HK$ 單價後建立草稿。");
      } catch {
        // ignore invalid prefill
      }
    }
  }, []);

  const livePreview = useMemo(() => {
    const discountCents = hkdInputToCents(form.discountHkd);
    if (discountCents === null) {
      return { valid: false as const, error: "折扣格式無效 / Invalid discount" };
    }
    const built: DocumentItemInput[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const converted = toSharedItemInput(items[idx], idx);
      if (!converted) {
        return {
          valid: false as const,
          error: `第 ${idx + 1} 行項目內容、數量或單價未填完整`,
        };
      }
      built.push(converted);
    }
    if (built.length === 0) {
      return { valid: false as const, error: "至少需要一筆明細" };
    }
    try {
      const totals = calculateDocumentTotals(built, discountCents);
      return { valid: true as const, totals, built, discountCents };
    } catch (err) {
      return {
        valid: false as const,
        error: err instanceof Error ? err.message : "Calculation error",
      };
    }
  }, [items, form.discountHkd]);

  async function openDetail(id: string) {
    setLoadingDetail(true);
    setError(null);
    try {
      const detail = await adminGetDocument(id);
      setSelectedDoc(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load document detail");
    } finally {
      setLoadingDetail(false);
    }
  }

  function openNewEditor() {
    setEditingDocId(null);
    setForm(emptyDocForm());
    setItems([defaultLineItem("PRODUCT")]);
    setError(null);
    setEditorOpen(true);
  }

  function openDraftEditor(doc: DocumentDto) {
    setEditingDocId(doc.id);
    setForm({
      docType: doc.docType,
      salesRepName: doc.salesRepName,
      issueDate: doc.issueDate.slice(0, 10),
      customerName: doc.customerName,
      customerAddress: doc.customerAddress,
      siteAddress: doc.siteAddress ?? "",
      customerAttn: doc.customerAttn ?? "",
      customerTel: doc.customerTel ?? "",
      customerEmail: doc.customerEmail ?? "",
      discountHkd: centsToHkdInput(doc.discountCents),
      validityTerms: doc.validityTerms,
      deliveryTerms: doc.deliveryTerms,
      paymentTerms: doc.paymentTerms,
      notes: doc.notes ?? "",
    });
    setItems(
      doc.items.map((it) => ({
        key: it.id || makeLineKey(),
        itemType: it.itemType,
        productId: it.productId ?? "",
        description: it.description,
        dimensionsText: it.dimensionsText ?? "",
        quantityText: it.quantity !== null ? String(it.quantity) : "",
        unit: it.unit ?? "",
        unitPriceHkd:
          it.unitPriceCents !== null ? centsToHkdInput(it.unitPriceCents) : "",
      })),
    );
    setError(null);
    setEditorOpen(true);
  }

  function moveItem(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }

  function applyCatalogProduct(index: number, productId: string) {
    const prod = products.find((p) => p.id === productId);
    if (!prod) {
      setItems((prev) =>
        prev.map((row, i) => (i === index ? { ...row, productId: "" } : row)),
      );
      return;
    }

    setItems((prev) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...row,
              productId: prod.id,
              description: prod.titleEn,
              dimensionsText: prod.dimensionsText ?? "",
              unit: prod.unit,
              unitPriceHkd: centsToHkdInput(prod.unitPriceCents),
            }
          : row,
      ),
    );
  }

  async function handleSaveDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!livePreview.valid) {
      setError(livePreview.error);
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = {
        docType: form.docType,
        issueDate: form.issueDate ? new Date(form.issueDate) : undefined,
        salesRepName: form.salesRepName.trim(),
        customerName: form.customerName.trim(),
        customerAddress: form.customerAddress.trim(),
        siteAddress: form.siteAddress.trim() || null,
        customerAttn: form.customerAttn.trim() || null,
        customerTel: form.customerTel.trim() || null,
        customerEmail: form.customerEmail.trim() || null,
        discountCents: livePreview.discountCents,
        validityTerms: form.validityTerms.trim(),
        deliveryTerms: form.deliveryTerms.trim(),
        paymentTerms: form.paymentTerms.trim(),
        notes: form.notes.trim() || null,
        items: livePreview.built,
      };

      const saved = editingDocId
        ? await adminUpdateDocument(editingDocId, payload)
        : await adminCreateDocument(payload);

      if (!editingDocId && form.linkedInquiryId) {
        await adminUpdateInquiry(form.linkedInquiryId, {
          status: "QUOTED",
          linkedDocId: saved.id,
        }).catch(() => {});
      }

      setEditorOpen(false);
      setSelectedDoc(saved);
      setNotice(`已儲存單據 ${saved.docNumber} (${formatHkdFromCents(saved.totalCents)})`);
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save document");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusTransition(docId: string, nextStatus: DocStatus) {
    setBusyAction(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await adminUpdateDocumentStatus(docId, nextStatus);
      setSelectedDoc(updated);
      setNotice(`單據 ${updated.docNumber} 狀態已更新為 ${updated.status}`);
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status transition failed");
    } finally {
      setBusyAction(false);
    }
  }

  async function handleConvert(docId: string) {
    setBusyAction(true);
    setError(null);
    setNotice(null);
    try {
      const child = await adminConvertDocument(docId);
      setSelectedDoc(child);
      setNotice(`已轉換並建立新單據 ${child.docNumber} (${child.docType})`);
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed");
    } finally {
      setBusyAction(false);
    }
  }

  async function handleRevise(docId: string) {
    setBusyAction(true);
    setError(null);
    setNotice(null);
    try {
      const rev = await adminReviseDocument(docId);
      setSelectedDoc(rev);
      setNotice(`已建立修訂草稿 ${rev.docNumber}`);
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Revision failed");
    } finally {
      setBusyAction(false);
    }
  }

  async function handlePdf(docId: string, persist: boolean) {
    setBusyAction(true);
    setError(null);
    setNotice(null);
    try {
      const { blob, filename, storageKey, storageUnavailable } =
        await adminDownloadDocumentPdf(docId, persist);
      const url = URL.createObjectURL(blob);
      if (persist) {
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setNotice(
          storageUnavailable
            ? `已下載 ${filename}（MinIO 未連線，僅輸出 PDF 串流）`
            : `已生成並儲存 PDF (${storageKey ?? filename})`,
        );
        await openDetail(docId);
        await loadList();
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF generation failed");
    } finally {
      setBusyAction(false);
    }
  }

  return (
    <AdminShell
      titleZh="報價單與單據"
      titleEn="Documents"
      subtitle="管理 SQ 報價單、INV 發票及 REC 收據；所有合計嚴格由 @repo/shared 港仙整數計算"
      actions={
        <button
          type="button"
          onClick={openNewEditor}
          className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
        >
          <Plus className="h-4 w-4" />
          <span>開立新單據 / New Document</span>
        </button>
      }
    >
      {error && (
        <div className="mb-5 rounded-md border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="mb-5 rounded-md border border-orange-500/40 bg-orange-950/40 px-4 py-3 text-sm text-orange-200">
          {notice}
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜尋單號 (SQ 2026-...)、客戶或營業員 / Search..."
            className="w-full rounded-md border border-neutral-800 bg-neutral-900 py-2 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <select
          value={docTypeFilter}
          onChange={(e) => setDocTypeFilter(e.target.value as DocType | "")}
          className="rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-white focus:border-orange-500 focus:outline-none"
        >
          <option value="">全部類型 / All Types</option>
          {DOC_TYPE_VALUES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as DocStatus | "")}
          className="rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-white focus:border-orange-500 focus:outline-none"
        >
          <option value="">全部狀態 / All Statuses</option>
          {DOC_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Main Layout: Table + Detail */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          {loading ? (
            <div className="flex items-center gap-2 py-12 text-sm text-neutral-400">
              <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
              <span>載入單據中...</span>
            </div>
          ) : docs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-800 bg-neutral-900 p-10 text-center text-sm text-neutral-400">
              尚無單據記錄，請點擊「開立新單據」建立。
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-800 bg-black/60 text-neutral-400 uppercase">
                  <tr>
                    <th className="px-4 py-3">單號 / Ref</th>
                    <th className="px-4 py-3">客戶 / Customer</th>
                    <th className="px-4 py-3">總額 / Total</th>
                    <th className="px-4 py-3">狀態 / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800">
                  {docs.map((doc) => {
                    const active = selectedDoc?.id === doc.id;
                    return (
                      <tr
                        key={doc.id}
                        onClick={() => void openDetail(doc.id)}
                        className={`cursor-pointer transition-colors ${
                          active ? "bg-orange-500/10" : "hover:bg-neutral-800/40"
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-mono font-semibold text-white">{doc.docNumber}</div>
                          <div className="text-[11px] text-neutral-500">{doc.docType}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-neutral-100">{doc.customerName}</div>
                          <div className="text-[11px] text-neutral-500">
                            Sales: {doc.salesRepName} · {doc.issueDate.slice(0, 10)}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-orange-400">
                          {formatHkdFromCents(doc.totalCents)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded border border-neutral-700 bg-neutral-950 px-2 py-0.5 text-[10px] font-semibold text-neutral-200">
                            {doc.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail Pane */}
        <div className="xl:col-span-5">
          {loadingDetail ? (
            <div className="flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 p-8 text-xs text-neutral-400">
              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
              <span>載入單據明細...</span>
            </div>
          ) : selectedDoc ? (
            <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-800 pb-4">
                <div>
                  <span className="rounded border border-orange-500/30 bg-orange-500/15 px-2 py-0.5 text-[10px] font-semibold text-orange-400">
                    {selectedDoc.docType} · {selectedDoc.status}
                  </span>
                  <h2 className="mt-2 font-mono text-xl font-semibold text-white">
                    {selectedDoc.docNumber}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {selectedDoc.customerName} · Sales: {selectedDoc.salesRepName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-neutral-400">Total Amount</p>
                  <p className="text-xl font-semibold text-orange-400">
                    {formatHkdFromCents(selectedDoc.totalCents)}
                  </p>
                </div>
              </div>

              {/* PDF & Action Controls */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => void handlePdf(selectedDoc.id, false)}
                  className="inline-flex items-center gap-1.5 rounded border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-orange-500/60 hover:text-orange-400 disabled:opacity-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>預覽 PDF / Preview</span>
                </button>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => void handlePdf(selectedDoc.id, true)}
                  className="inline-flex items-center gap-1.5 rounded bg-orange-500 px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-orange-400 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>生成並下載 PDF</span>
                </button>

                {selectedDoc.status === "DRAFT" && (
                  <button
                    type="button"
                    onClick={() => openDraftEditor(selectedDoc)}
                    className="inline-flex items-center gap-1.5 rounded border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-medium text-orange-300 hover:bg-orange-500/25"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>編輯草稿 / Edit Draft</span>
                  </button>
                )}

                {selectedDoc.status !== "DRAFT" && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleRevise(selectedDoc.id)}
                    className="inline-flex items-center gap-1.5 rounded border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-orange-500/60"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>建立修訂版 / Revise</span>
                  </button>
                )}

                {(selectedDoc.status === "SENT" || selectedDoc.status === "ACCEPTED") &&
                  selectedDoc.docType !== "RECEIPT" && (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => void handleConvert(selectedDoc.id)}
                      className="inline-flex items-center gap-1.5 rounded border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-300 hover:bg-orange-500/25"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      <span>
                        {selectedDoc.docType === "QUOTATION"
                          ? "轉為發票 / Convert to Invoice"
                          : "轉為收據 / Convert to Receipt"}
                      </span>
                    </button>
                  )}
              </div>

              {/* Status Transitions */}
              {getAllowedStatusActions(selectedDoc).length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-xs">
                  <span className="text-neutral-400">變更狀態 / Set Status:</span>
                  {getAllowedStatusActions(selectedDoc).map((nextSt) => (
                    <button
                      key={nextSt}
                      type="button"
                      disabled={busyAction}
                      onClick={() => void handleStatusTransition(selectedDoc.id, nextSt)}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                        nextSt === "VOID" || nextSt === "REJECTED"
                          ? "border border-red-500/40 bg-red-950/50 text-red-300 hover:bg-red-900/60"
                          : "border border-neutral-700 bg-neutral-900 text-neutral-100 hover:border-orange-500/60 hover:text-orange-400"
                      }`}
                    >
                      → {nextSt}
                    </button>
                  ))}
                </div>
              )}

              {/* Customer & Site Metadata */}
              <div className="space-y-1 text-xs text-neutral-300">
                <p>
                  <span className="text-neutral-500">Billing Address: </span>
                  {selectedDoc.customerAddress}
                </p>
                {selectedDoc.siteAddress && (
                  <p>
                    <span className="text-neutral-500">Site Address: </span>
                    <strong className="text-orange-300">{selectedDoc.siteAddress}</strong>
                  </p>
                )}
                {(selectedDoc.customerAttn || selectedDoc.customerTel) && (
                  <p>
                    <span className="text-neutral-500">Attn / Tel: </span>
                    {selectedDoc.customerAttn || "—"} / {selectedDoc.customerTel || "—"}
                  </p>
                )}
              </div>

              {/* Line Items */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 divide-y divide-neutral-800">
                {selectedDoc.items.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3 p-3 text-xs">
                    <div className="min-w-0">
                      <span className="mr-2 rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-300">
                        {item.itemType}
                      </span>
                      <span className="whitespace-pre-line font-medium text-white">
                        {item.description}
                      </span>
                      {item.dimensionsText && (
                        <p className="mt-0.5 text-[11px] text-neutral-400">
                          {item.dimensionsText}
                        </p>
                      )}
                    </div>
                    {item.itemType !== "NOTE" && item.lineTotalCents !== null && (
                      <div className="shrink-0 text-right">
                        <p className="font-semibold text-orange-400">
                          {formatHkdFromCents(item.lineTotalCents)}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          {item.quantity} {item.unit} ×{" "}
                          {formatHkdFromCents(item.unitPriceCents ?? 0)}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-neutral-800 bg-neutral-900 p-8 text-center text-xs text-neutral-500">
              點擊左側單據即可預覽明細、轉換發票／收據或下載 PDF。
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Draft Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/85 p-4 py-6 backdrop-blur-xs">
          <div className="w-full max-w-4xl rounded-xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h2 className="text-base font-semibold text-white">
                {editingDocId ? "編輯草稿單據 / Edit Draft Document" : "建立新單據草稿 / Create Document"}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDocument} className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    單據類型 / Doc Type
                  </label>
                  <select
                    disabled={Boolean(editingDocId)}
                    value={form.docType}
                    onChange={(e) => setForm({ ...form, docType: e.target.value as DocType })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none disabled:opacity-60"
                  >
                    {DOC_TYPE_VALUES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    營業員 / Sales Rep *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.salesRepName}
                    onChange={(e) => setForm({ ...form, salesRepName: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    簽發日期 / Issue Date
                  </label>
                  <input
                    type="date"
                    value={form.issueDate}
                    onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    客戶公司名稱 / Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    送貨／工程地址 / Site Address
                  </label>
                  <input
                    type="text"
                    value={form.siteAddress}
                    onChange={(e) => setForm({ ...form, siteAddress: e.target.value })}
                    placeholder="Optional (shown at top of table)"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300">
                  賬單地址 / Billing Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.customerAddress}
                  onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    聯絡人 / Attn
                  </label>
                  <input
                    type="text"
                    value={form.customerAttn}
                    onChange={(e) => setForm({ ...form, customerAttn: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    電話 / Tel
                  </label>
                  <input
                    type="text"
                    value={form.customerTel}
                    onChange={(e) => setForm({ ...form, customerTel: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    電郵 / Email
                  </label>
                  <input
                    type="email"
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Line Items Builder */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    報價明細項目 / Line Items ({items.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setItems((prev) => [...prev, defaultLineItem("PRODUCT")])}
                      className="rounded border border-orange-500/40 bg-orange-500/15 px-2.5 py-1 text-[11px] font-medium text-orange-300 hover:bg-orange-500/25"
                    >
                      + 產品 / PRODUCT
                    </button>
                    <button
                      type="button"
                      onClick={() => setItems((prev) => [...prev, defaultLineItem("SERVICE")])}
                      className="rounded border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-neutral-200 hover:border-orange-500/50"
                    >
                      + 工程服務 / SERVICE
                    </button>
                    <button
                      type="button"
                      onClick={() => setItems((prev) => [...prev, defaultLineItem("NOTE")])}
                      className="rounded border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-neutral-200 hover:border-orange-500/50"
                    >
                      + 標題備註 / NOTE
                    </button>
                  </div>
                </div>

                {items.map((row, index) => (
                  <div
                    key={row.key}
                    className="rounded-md border border-neutral-800 bg-neutral-900 p-3 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-neutral-500">
                          #{index + 1}
                        </span>
                        <span className="rounded bg-orange-500/15 px-2 py-0.5 text-[10px] font-semibold text-orange-400">
                          {row.itemType}
                        </span>
                        {row.itemType === "PRODUCT" && products.length > 0 && (
                          <select
                            value={row.productId}
                            onChange={(e) => applyCatalogProduct(index, e.target.value)}
                            className="max-w-[240px] rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-[11px] text-neutral-200"
                          >
                            <option value="">-- 從目錄快速填入 / Pick Catalog --</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.sku} · {p.titleEn} ({formatHkdFromCents(p.unitPriceCents)})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(index, -1)}
                          disabled={index === 0}
                          className="rounded p-1 text-neutral-400 hover:bg-neutral-800 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(index, 1)}
                          disabled={index === items.length - 1}
                          className="rounded p-1 text-neutral-400 hover:bg-neutral-800 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setItems((prev) => prev.filter((_, i) => i !== index))
                            }
                            className="rounded p-1 text-red-400 hover:bg-red-950/60"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-12">
                      <div className={row.itemType === "NOTE" ? "sm:col-span-12" : "sm:col-span-6"}>
                        <textarea
                          rows={row.itemType === "NOTE" ? 2 : 1}
                          required
                          value={row.description}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((it, i) =>
                                i === index ? { ...it, description: e.target.value } : it,
                              ),
                            )
                          }
                          placeholder={
                            row.itemType === "NOTE"
                              ? "Section header or color notes..."
                              : "Item description *"
                          }
                          className="w-full rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                        />
                      </div>

                      {row.itemType !== "NOTE" && (
                        <>
                          <div className="sm:col-span-2">
                            <input
                              type="number"
                              min={1}
                              required
                              value={row.quantityText}
                              onChange={(e) =>
                                setItems((prev) =>
                                  prev.map((it, i) =>
                                    i === index ? { ...it, quantityText: e.target.value } : it,
                                  ),
                                )
                              }
                              placeholder="Qty"
                              className="w-full rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              required
                              value={row.unit}
                              onChange={(e) =>
                                setItems((prev) =>
                                  prev.map((it, i) =>
                                    i === index ? { ...it, unit: e.target.value } : it,
                                  ),
                                )
                              }
                              placeholder="Unit"
                              className="w-full rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              required
                              value={row.unitPriceHkd}
                              onChange={(e) =>
                                setItems((prev) =>
                                  prev.map((it, i) =>
                                    i === index ? { ...it, unitPriceHkd: e.target.value } : it,
                                  ),
                                )
                              }
                              placeholder="HK$"
                              className="w-full rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                            />
                          </div>
                        </>
                      )}
                    </div>

                    {row.itemType !== "NOTE" && (
                      <input
                        type="text"
                        value={row.dimensionsText}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it, i) =>
                              i === index ? { ...it, dimensionsText: e.target.value } : it,
                            ),
                          )
                        }
                        placeholder="Dimensions (optional, e.g. Size : 1000 W x 1800 H mm)"
                        className="w-full rounded border border-neutral-800 bg-neutral-950 px-2.5 py-1 text-[11px] text-neutral-300 focus:border-orange-500 focus:outline-none"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Discount & Live Shared Totals */}
              <div className="grid gap-4 rounded-lg border border-orange-500/30 bg-neutral-950 p-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    折扣金額 (HK$) / Discount HKD
                  </label>
                  <input
                    type="text"
                    value={form.discountHkd}
                    onChange={(e) => setForm({ ...form, discountHkd: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="flex flex-col justify-center text-right text-xs">
                  {livePreview.valid ? (
                    <>
                      <p className="text-neutral-400">
                        小計 Subtotal: {formatHkdFromCents(livePreview.totals.subtotalCents)}
                      </p>
                      <p className="text-neutral-400">
                        折扣 Discount: -{formatHkdFromCents(livePreview.totals.discountCents)}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-orange-400">
                        Total: {formatHkdFromCents(livePreview.totals.totalCents)}
                      </p>
                    </>
                  ) : (
                    <p className="text-red-400">{livePreview.error}</p>
                  )}
                </div>
              </div>

              {/* Terms */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] text-neutral-400">Validity Terms</label>
                  <input
                    type="text"
                    required
                    value={form.validityTerms}
                    onChange={(e) => setForm({ ...form, validityTerms: e.target.value })}
                    className="mt-1 w-full rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-400">Delivery Terms</label>
                  <input
                    type="text"
                    required
                    value={form.deliveryTerms}
                    onChange={(e) => setForm({ ...form, deliveryTerms: e.target.value })}
                    className="mt-1 w-full rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-400">Payment Terms</label>
                  <input
                    type="text"
                    required
                    value={form.paymentTerms}
                    onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })}
                    className="mt-1 w-full rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-md border border-neutral-700 bg-neutral-950 px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
                >
                  取消 / Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !livePreview.valid}
                  className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-5 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400 disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingDocId ? "更新草稿 / Update Draft" : "建立草稿 / Create Draft"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
