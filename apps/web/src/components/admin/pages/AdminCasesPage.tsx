"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Edit3, ImagePlus, Loader2, Plus, Search, Star, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import type { CaseDto, ProductDto } from "@/lib/api";
import {
  adminCreateCase,
  adminDeleteCase,
  adminDeleteCaseImage,
  adminListCases,
  adminListProducts,
  adminSetCaseCoverImage,
  adminUpdateCase,
  adminUploadCaseImages,
} from "@/lib/admin-api";
import { HK_REGIONS, formatHkLocation } from "@/lib/hk-locations";

interface CaseFormState {
  slug: string;
  titleEn: string;
  titleZh: string;
  clientName: string;
  locationRegion: string;
  locationDistrict: string;
  summaryEn: string;
  summaryZh: string;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: string;
  productIds: string[];
}

const EMPTY_CASE: CaseFormState = {
  slug: "",
  titleEn: "",
  titleZh: "",
  clientName: "",
  locationRegion: "",
  locationDistrict: "",
  summaryEn: "",
  summaryZh: "",
  isPublished: true,
  isFeatured: false,
  sortOrder: "100",
  productIds: [],
};

const MAX_FEATURED_CASES = 6;
const FEATURED_CASE_ORDER_OPTIONS = Array.from(
  { length: MAX_FEATURED_CASES },
  (_, index) => index + 1,
);

export default function AdminCasesPage() {
  const [cases, setCases] = useState<CaseDto[]>([]);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [publishFilter, setPublishFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<CaseDto | null>(null);
  const [form, setForm] = useState<CaseFormState>(EMPTY_CASE);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [casesRes, productsRes] = await Promise.all([
        adminListCases({
          isPublished:
            publishFilter === "ALL"
              ? undefined
              : publishFilter === "PUBLISHED",
          q: searchQuery.trim() || undefined,
          page: 1,
          pageSize: 100,
        }),
        adminListProducts({ page: 1, pageSize: 100 }),
      ]);
      setCases(casesRes.items);
      setProducts(productsRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load case studies");
    } finally {
      setLoading(false);
    }
  }, [publishFilter, searchQuery]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function openCreateModal() {
    setEditingCase(null);
    setForm(EMPTY_CASE);
    setPendingFiles([]);
    setError(null);
    setModalOpen(true);
  }

  function openEditModal(cs: CaseDto) {
    setEditingCase(cs);
    setForm({
      slug: cs.slug,
      titleEn: cs.titleEn,
      titleZh: cs.titleZh ?? "",
      clientName: cs.clientName ?? "",
      locationRegion: cs.locationRegion ?? "",
      locationDistrict: cs.locationDistrict ?? "",
      summaryEn: cs.summaryEn ?? "",
      summaryZh: cs.summaryZh ?? "",
      isPublished: cs.isPublished,
      isFeatured: Boolean(cs.isFeatured),
      sortOrder: String(cs.sortOrder ?? 100),
      productIds: cs.products.map((p) => p.id),
    });
    setPendingFiles([]);
    setError(null);
    setModalOpen(true);
  }

  function toggleProduct(productId: string) {
    setForm((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(productId)
        ? prev.productIds.filter((id) => id !== productId)
        : [...prev.productIds, productId],
    }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedOrder = form.sortOrder.trim();
    let parsedOrder = 100;
    if (form.isFeatured) {
      parsedOrder = /^\d+$/.test(trimmedOrder) ? Number.parseInt(trimmedOrder, 10) : NaN;
      if (
        !Number.isSafeInteger(parsedOrder) ||
        parsedOrder < 1 ||
        parsedOrder > MAX_FEATURED_CASES
      ) {
        setError(
          `顯示次序必須為 1 至 ${MAX_FEATURED_CASES} / Sort order must be between 1 and ${MAX_FEATURED_CASES}.`,
        );
        return;
      }
    }

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const location = formatHkLocation(form.locationRegion, form.locationDistrict);
      const payload = {
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
        titleEn: form.titleEn.trim(),
        titleZh: form.titleZh.trim() || null,
        clientName: form.clientName.trim() || null,
        location,
        locationRegion: form.locationRegion || null,
        locationDistrict: form.locationDistrict || null,
        summaryEn: form.summaryEn.trim() || null,
        summaryZh: form.summaryZh.trim() || null,
        isPublished: form.isPublished,
        isFeatured: form.isFeatured,
        sortOrder: parsedOrder,
        productIds: form.productIds,
      };

      let saved = editingCase
        ? await adminUpdateCase(editingCase.id, payload)
        : await adminCreateCase(payload);

      if (pendingFiles.length > 0) {
        saved = await adminUploadCaseImages(saved.id, pendingFiles);
      }

      setNotice(
        editingCase ? `已更新案例 ${saved.titleEn}` : `已新增案例 ${saved.titleEn}`,
      );
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save case study");
    } finally {
      setSaving(false);
    }
  }

  const featuredCount = cases.filter((item) => item.isFeatured).length;

  async function handleToggleFeatured(cs: CaseDto) {
    setError(null);
    setNotice(null);

    const nextFeatured = !cs.isFeatured;
    if (nextFeatured && featuredCount >= MAX_FEATURED_CASES) {
      setError(
        `首頁精選項目案例最多只可選擇 ${MAX_FEATURED_CASES} 個，請先取消其中一個再設定。`,
      );
      return;
    }

    const nextSortOrder = nextFeatured
      ? cs.sortOrder >= 1 && cs.sortOrder <= MAX_FEATURED_CASES
        ? cs.sortOrder
        : Math.min(MAX_FEATURED_CASES, featuredCount + 1)
      : 100;

    try {
      const updated = await adminUpdateCase(cs.id, {
        isFeatured: nextFeatured,
        sortOrder: nextSortOrder,
      });
      setCases((prev) => prev.map((item) => (item.id === cs.id ? updated : item)));
      setNotice(
        updated.isFeatured
          ? `已將「${updated.titleZh || updated.titleEn}」設為首頁精選案例（第 ${updated.sortOrder} 位）`
          : `已取消「${updated.titleZh || updated.titleEn}」的首頁精選標記`,
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update featured flag");
    }
  }

  async function handleDelete(cs: CaseDto) {
    setError(null);
    setNotice(null);
    try {
      await adminDeleteCase(cs.id);
      setNotice(`已刪除案例 ${cs.titleEn}`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete case study");
    }
  }

  async function handleUploadMore(files: FileList | null) {
    if (!editingCase || !files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const updated = await adminUploadCaseImages(editingCase.id, Array.from(files));
      setEditingCase(updated);
      setNotice(`已上載 ${files.length} 張案例實景圖`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSetCover(key: string) {
    if (!editingCase) return;
    setError(null);
    try {
      const updated = await adminSetCaseCoverImage(editingCase.id, key);
      setEditingCase(updated);
      setNotice("已更新項目封面圖片 / Case cover updated");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set cover image");
    }
  }

  async function handleRemoveImage(key: string) {
    if (!editingCase) return;
    setError(null);
    try {
      const updated = await adminDeleteCaseImage(editingCase.id, key);
      setEditingCase(updated);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove image");
    }
  }

  const activeRegion = HK_REGIONS.find((r) => r.value === form.locationRegion);
  const availableDistricts = activeRegion?.districts ?? [];

  return (
    <AdminShell
      titleZh="項目案例管理"
      titleEn="Case Studies"
      subtitle={`管理已完工寫字樓工程案例 · 首頁精選輪播：${featuredCount} / ${MAX_FEATURED_CASES}（顯示次序 1–${MAX_FEATURED_CASES}）`}
      actions={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
        >
          <Plus className="h-4 w-4" />
          <span>新增案例 / New Case</span>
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

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜尋案例名稱、客戶或地區 / Search..."
            className="w-full rounded-md border border-neutral-800 bg-neutral-900 py-2 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-1.5">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setPublishFilter(st)}
              className={`rounded-md px-3 py-2 text-xs font-medium ${
                publishFilter === st
                  ? "bg-orange-500 font-semibold text-neutral-950"
                  : "border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
          <span>載入案例中...</span>
        </div>
      ) : cases.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-800 bg-neutral-900 p-10 text-center text-sm text-neutral-400">
          尚無項目案例，點擊右上角「新增案例」建立。
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cases.map((cs) => (
            <div
              key={cs.id}
              className="flex flex-col justify-between rounded-xl border border-neutral-800 bg-neutral-900 p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        cs.isPublished
                          ? "border border-orange-500/30 bg-orange-500/15 text-orange-400"
                          : "bg-neutral-800 text-neutral-400"
                      }`}
                    >
                      {cs.isPublished ? "PUBLISHED" : "DRAFT"}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleToggleFeatured(cs)}
                      title="切換是否於首頁精選展示"
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                        cs.isFeatured
                          ? "border-orange-500/40 bg-orange-500/20 text-orange-300"
                          : "border-neutral-800 bg-neutral-950 text-neutral-500 hover:border-orange-500/40 hover:text-orange-300"
                      }`}
                    >
                      <Star
                        className={`h-3 w-3 ${cs.isFeatured ? "fill-current" : ""}`}
                      />
                      <span>{cs.isFeatured ? "首頁精選" : "設為精選"}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <span className="font-mono">
                      {cs.isFeatured ? `第 ${cs.sortOrder} 位` : "—"}
                    </span>
                    <span>·</span>
                    <span>{cs.products.length} linked products</span>
                  </div>
                </div>
                <h3 className="mt-3 text-base font-semibold text-white">{cs.titleEn}</h3>
                {cs.titleZh && <p className="mt-0.5 text-xs text-neutral-400">{cs.titleZh}</p>}
                {cs.location && (
                  <p className="mt-2 text-xs text-orange-400">{cs.location}</p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-neutral-800 pt-3">
                <button
                  type="button"
                  onClick={() => openEditModal(cs)}
                  className="inline-flex items-center gap-1 rounded border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-neutral-200 hover:border-orange-500/60 hover:text-orange-400"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>編輯 / Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cs)}
                  className="inline-flex items-center gap-1 rounded border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs text-neutral-400 hover:border-red-500/50 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>刪除</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 py-8 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h2 className="text-base font-semibold text-white">
                {editingCase ? "編輯項目案例 / Edit Case Study" : "新增項目案例 / Create Case Study"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    英文標題 / English Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.titleEn}
                    onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    中文標題 / Chinese Title
                  </label>
                  <input
                    type="text"
                    value={form.titleZh}
                    onChange={(e) => setForm({ ...form, titleZh: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    客戶名稱 / Client Name
                  </label>
                  <input
                    type="text"
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    區域 / Region
                  </label>
                  <select
                    value={form.locationRegion}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        locationRegion: e.target.value,
                        locationDistrict: "",
                      })
                    }
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    <option value="">-- 選擇區域 / Select Region --</option>
                    {HK_REGIONS.map((region) => (
                      <option key={region.value} value={region.value}>
                        {region.labelZh} / {region.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    地區 / District
                  </label>
                  <select
                    disabled={!form.locationRegion}
                    value={form.locationDistrict}
                    onChange={(e) =>
                      setForm({ ...form, locationDistrict: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none disabled:opacity-50"
                  >
                    <option value="">-- 選擇地區 / Select District --</option>
                    {availableDistricts.map((dist) => (
                      <option key={dist.value} value={dist.value}>
                        {dist.labelZh} / {dist.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300">
                  英文工程簡介 / English Summary (選填)
                </label>
                <textarea
                  rows={3}
                  value={form.summaryEn}
                  onChange={(e) => setForm({ ...form, summaryEn: e.target.value })}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300">
                  中文工程簡介 / Chinese Summary
                </label>
                <textarea
                  rows={2}
                  value={form.summaryZh}
                  onChange={(e) => setForm({ ...form, summaryZh: e.target.value })}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Linked Products Picker */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
                <p className="text-xs font-semibold text-neutral-300">
                  關聯產品（選取此工程採用的家俬）/ Linked Products
                </p>
                <div className="mt-2.5 grid max-h-40 gap-2 overflow-y-auto sm:grid-cols-2">
                  {products.map((prod) => {
                    const checked = form.productIds.includes(prod.id);
                    return (
                      <label
                        key={prod.id}
                        className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-xs ${
                          checked
                            ? "border-orange-500/50 bg-orange-500/10 text-orange-300"
                            : "border-neutral-800 bg-neutral-900 text-neutral-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProduct(prod.id)}
                          className="accent-orange-500"
                        />
                        <span className="truncate">
                          {prod.sku} · {prod.titleEn}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Images */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-neutral-300">
                    項目實景圖片 ({editingCase ? editingCase.imageUrls.length : pendingFiles.length})
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-medium text-orange-300 hover:bg-orange-500/25">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{uploading ? "上載中..." : "上載案例圖片 / Upload Photos"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        if (editingCase) {
                          void handleUploadMore(e.target.files);
                        } else if (e.target.files) {
                          setPendingFiles(Array.from(e.target.files));
                        }
                      }}
                    />
                  </label>
                </div>

                {!editingCase && pendingFiles.length > 0 && (
                  <p className="mt-2 text-xs text-orange-400">
                    已選擇 {pendingFiles.length} 張圖片，按「建立案例」後將自動上載。
                  </p>
                )}

                {editingCase && editingCase.imageUrls.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {editingCase.imageUrls.map((url, idx) => {
                      const key = editingCase.imageKeys[idx];
                      const isCover =
                        key !== undefined &&
                        (editingCase.coverImageKey
                          ? key === editingCase.coverImageKey
                          : idx === 0);
                      return (
                        <div
                          key={`${key ?? url}-${idx}`}
                          className={`group relative aspect-[4/3] overflow-hidden rounded border bg-neutral-900 ${
                            isCover
                              ? "border-orange-500 ring-2 ring-orange-500/30"
                              : "border-neutral-800"
                          }`}
                        >
                          <img src={url} alt="" className="h-full w-full object-cover" />
                          {isCover && (
                            <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-neutral-950 shadow">
                              <Star className="h-2.5 w-2.5 fill-current" />
                              封面 Cover
                            </span>
                          )}
                          {key && !isCover && (
                            <button
                              type="button"
                              onClick={() => void handleSetCover(key)}
                              className="absolute bottom-1.5 left-1.5 rounded bg-black/85 px-2 py-0.5 text-[10px] font-medium text-orange-300 hover:bg-orange-500 hover:text-neutral-950"
                            >
                              設為封面 / Set Cover
                            </button>
                          )}
                          {key && (
                            <button
                              type="button"
                              onClick={() => void handleRemoveImage(key)}
                              title="Remove image"
                              className="absolute top-1.5 right-1.5 rounded bg-black/80 p-1 text-red-400 opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid gap-4 rounded-lg border border-neutral-800 bg-neutral-950 p-4 sm:grid-cols-2 sm:items-center">
                <div className="space-y-2.5">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-200">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                      className="h-4 w-4 accent-orange-500"
                    />
                    <span>公開發布到網站 / Publish on Public Website</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-200">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const currentNum = Number.parseInt(form.sortOrder, 10);
                        const validOrder =
                          currentNum >= 1 && currentNum <= MAX_FEATURED_CASES
                            ? String(currentNum)
                            : String(Math.min(MAX_FEATURED_CASES, featuredCount + 1));
                        setForm({
                          ...form,
                          isFeatured: checked,
                          sortOrder: checked ? validOrder : "100",
                        });
                      }}
                      className="h-4 w-4 accent-orange-500"
                    />
                    <span>★ 設為首頁精選案例（最多 {MAX_FEATURED_CASES} 個）</span>
                  </label>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <label className="text-xs font-medium text-neutral-300">
                    顯示次序 (1–{MAX_FEATURED_CASES})
                  </label>
                  <select
                    disabled={!form.isFeatured}
                    value={
                      form.isFeatured
                        ? Number.parseInt(form.sortOrder, 10) >= 1 &&
                          Number.parseInt(form.sortOrder, 10) <= MAX_FEATURED_CASES
                          ? form.sortOrder
                          : "1"
                        : ""
                    }
                    onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    className="w-36 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm text-white focus:border-orange-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {!form.isFeatured ? (
                      <option value="">需先勾選首頁精選</option>
                    ) : (
                      FEATURED_CASE_ORDER_OPTIONS.map((num) => (
                        <option key={num} value={String(num)}>
                          第 {num} 位
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-neutral-700 bg-neutral-950 px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
                >
                  取消 / Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-5 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingCase ? "儲存更新 / Save" : "建立案例 / Create"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
