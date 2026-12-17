import { useCallback, useEffect, useState } from "react";
import { Clock, FileText, Loader2, Mail, MapPin, Phone, RefreshCw, Send } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  DOC_PREFILL_STORAGE_KEY,
  adminGetWorkflowStatus,
  adminListInquiries,
  adminRunInquiryDigest,
  adminUpdateInquiry,
  type InquiryDto,
  type InquiryStatus,
  type WorkflowStatusDto,
} from "@/lib/admin-api";

const INQUIRY_STATUSES: InquiryStatus[] = ["NEW", "REVIEWED", "QUOTED", "ARCHIVED"];

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<InquiryDto | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatusDto | null>(null);
  const [runningDigest, setRunningDigest] = useState(false);

  const loadWorkflowStatus = useCallback(async () => {
    try {
      const status = await adminGetWorkflowStatus();
      setWorkflowStatus(status);
    } catch {
      // Ignore non-critical workflow status errors in the inquiries list.
    }
  }, []);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminListInquiries({
        status: statusFilter || undefined,
        page: 1,
        pageSize: 50,
      });
      setInquiries(res.items);
      if (selected) {
        const refreshed = res.items.find((i) => i.id === selected.id);
        if (refreshed) setSelected(refreshed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inquiries");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, selected]);

  useEffect(() => {
    void loadInquiries();
    void loadWorkflowStatus();
  }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleRunInquiryDigest() {
    setRunningDigest(true);
    setError(null);
    setNotice(null);
    try {
      const res = await adminRunInquiryDigest();
      setNotice(res.message);
      await loadWorkflowStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run inquiry digest");
    } finally {
      setRunningDigest(false);
    }
  }

  async function handleStatusChange(id: string, status: InquiryStatus) {
    setUpdatingId(id);
    setError(null);
    setNotice(null);
    try {
      const updated = await adminUpdateInquiry(id, { status });
      setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
      if (selected?.id === id) setSelected(updated);
      setNotice(`已更新查詢狀態為 ${status}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update inquiry");
    } finally {
      setUpdatingId(null);
    }
  }

  function handleCreateQuoteFromInquiry(inq: InquiryDto) {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(
      DOC_PREFILL_STORAGE_KEY,
      JSON.stringify({
        customerName: inq.companyName || inq.contactName,
        customerAddress: inq.siteAddress || "Hong Kong",
        siteAddress: inq.siteAddress || undefined,
        customerAttn: inq.contactName,
        customerTel: inq.contactPhone || undefined,
        customerEmail: inq.contactEmail || undefined,
        notes: `From Inquiry ${inq.id}: ${inq.message}`,
        inquiryId: inq.id,
        items: [
          {
            itemType: "NOTE",
            description: `Customer Inquiry Reference: ${inq.message.slice(0, 200)}`,
          },
        ],
      }),
    );
    window.location.assign("/admin/documents?fromPrefill=1");
  }

  return (
    <AdminShell
      titleZh="客戶報價查詢"
      titleEn="Inquiries"
      subtitle="管理網站聯絡表單收到的商業查詢，並可直接轉成報價單草稿"
      actions={
        <button
          type="button"
          onClick={() => void loadInquiries()}
          className="inline-flex items-center gap-1.5 rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-neutral-200 hover:border-orange-500/50"
        >
          <RefreshCw className="h-3.5 w-3.5 text-orange-400" />
          <span>重新整理 / Refresh</span>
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

      {workflowStatus && (
        <div className="mb-5 flex flex-col justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-900/90 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-neutral-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-orange-400">
              <Clock className="h-3.5 w-3.5" />
              <span>每日 08:30 HKT 自動電郵摘要</span>
            </span>
            <span>
              模式：
              <strong className="text-white uppercase">
                {workflowStatus.emailProvider === "console"
                  ? "未設定 (Console 預覽)"
                  : workflowStatus.emailProvider}
              </strong>
            </span>
            <span>
              收件人：
              <strong className="text-white">
                {workflowStatus.recipientsConfigured
                  ? `已設定 (${workflowStatus.recipientsCount})`
                  : "未設定 WORKFLOW_ALERT_TO"}
              </strong>
            </span>
            <span>
              現時未看 (NEW)：
              <strong className="text-orange-400">{workflowStatus.currentUnreadCount} 宗</strong>
            </span>
            {workflowStatus.nextRunAt && (
              <span className="text-neutral-400">
                下次執行：{new Date(workflowStatus.nextRunAt).toLocaleString("zh-HK")}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={runningDigest}
            onClick={() => void handleRunInquiryDigest()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-300 hover:bg-orange-500 hover:text-neutral-950 disabled:opacity-50"
          >
            {runningDigest ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>立即測試發送 / Test Digest</span>
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setStatusFilter("")}
          className={`rounded-md px-3 py-2 text-xs font-medium ${
            statusFilter === ""
              ? "bg-orange-500 font-semibold text-neutral-950"
              : "border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50"
          }`}
        >
          全部 / All
        </button>
        {INQUIRY_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-md px-3 py-2 text-xs font-medium ${
              statusFilter === st
                ? "bg-orange-500 font-semibold text-neutral-950"
                : "border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
          <span>載入查詢記錄中...</span>
        </div>
      ) : inquiries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-800 bg-neutral-900 p-10 text-center text-sm text-neutral-400">
          目前沒有符合條件的客戶查詢。
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {inquiries.map((inq) => {
              const isSelected = selected?.id === inq.id;
              return (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => setSelected(inq)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-orange-500 bg-neutral-900"
                      : "border-neutral-800 bg-neutral-900/70 hover:border-orange-500/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-white">
                        {inq.companyName || inq.contactName}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-400">
                        Attn: {inq.contactName} ·{" "}
                        {new Date(inq.createdAt).toLocaleString("en-HK")}
                      </p>
                    </div>
                    <span className="shrink-0 rounded border border-orange-500/30 bg-orange-500/15 px-2 py-0.5 text-[11px] font-semibold text-orange-400">
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-xs text-neutral-300">{inq.message}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            {selected ? (
              <div className="sticky top-24 rounded-xl border border-neutral-800 bg-neutral-900 p-6">
                <div className="flex items-start justify-between gap-2 border-b border-neutral-800 pb-4">
                  <div>
                    <p className="font-mono text-[11px] text-neutral-500">{selected.id}</p>
                    <h2 className="mt-1 text-lg font-semibold text-white">
                      {selected.companyName || selected.contactName}
                    </h2>
                    <p className="text-xs text-neutral-400">聯絡人: {selected.contactName}</p>
                  </div>
                  <select
                    value={selected.status}
                    disabled={updatingId === selected.id}
                    onChange={(e) =>
                      void handleStatusChange(selected.id, e.target.value as InquiryStatus)
                    }
                    className="rounded-md border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs font-semibold text-orange-400 focus:border-orange-500 focus:outline-none"
                  >
                    {INQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 space-y-2.5 text-xs text-neutral-300">
                  {selected.contactPhone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-orange-400" />
                      <span>{selected.contactPhone}</span>
                    </p>
                  )}
                  {selected.contactEmail && (
                    <p className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-orange-400" />
                      <span>{selected.contactEmail}</span>
                    </p>
                  )}
                  {selected.siteAddress && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-orange-400" />
                      <span>{selected.siteAddress}</span>
                    </p>
                  )}
                </div>

                <div className="mt-5 rounded-lg border border-neutral-800 bg-neutral-950 p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    查詢內容 / Message
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-200">
                    {selected.message}
                  </p>
                </div>

                {selected.linkedDoc && (
                  <div className="mt-4 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-xs text-orange-300">
                    已關聯單據: <strong>{selected.linkedDoc.docNumber}</strong> (
                    {selected.linkedDoc.status})
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleCreateQuoteFromInquiry(selected)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
                >
                  <FileText className="h-4 w-4" />
                  <span>轉為報價單草稿 / Create Quotation Draft</span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-neutral-800 bg-neutral-900 p-8 text-center text-xs text-neutral-500">
                點擊左方任一查詢項目以查看詳情及跟進狀態。
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
