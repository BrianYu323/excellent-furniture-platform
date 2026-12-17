"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Archive,
  Edit3,
  FolderPlus,
  ImagePlus,
  Loader2,
  Plus,
  Search,
  Star,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import {
  PRODUCT_STATUS_VALUES,
  formatHkdFromCents,
  type AiProductDraftOutput,
} from "@repo/shared";
import { AdminShell } from "@/components/admin/AdminShell";
import type { ProductDto, ProductStatus } from "@/lib/api";
import {
  AI_PRODUCT_DRAFT_STORAGE_KEY,
  adminArchiveProduct,
  adminCreateProduct,
  adminCreateProductCategory,
  adminDeleteProductCategory,
  adminDeleteProductImage,
  adminListProductCategories,
  adminListProducts,
  adminSetProductCoverImage,
  adminUpdateProduct,
  adminUploadProductImages,
  type ProductCategoryDto,
} from "@/lib/admin-api";
import { centsToHkdInput, hkdInputToCents } from "@/lib/money";

interface ProductFormState {
  sku: string;
  slug: string;
  titleEn: string;
  titleZh: string;
  category: string;
  descriptionEn: string;
  descriptionZh: string;
  lengthMm: string;
  widthMm: string;
  heightMm: string;
  materialsText: string;
  colorsText: string;
  unit: string;
  priceHkd: string;
  status: ProductStatus;
  isFeatured: boolean;
  sortOrder: string;
}

const EMPTY_FORM: ProductFormState = {
  sku: "",
  slug: "",
  titleEn: "",
  titleZh: "",
  category: "Workstations",
  descriptionEn: "",
  descriptionZh: "",
  lengthMm: "",
  widthMm: "",
  heightMm: "",
  materialsText: "",
  colorsText: "",
  unit: "no.",
  priceHkd: "",
  status: "ACTIVE",
  isFeatured: false,
  sortOrder: "100",
};

const MAX_FEATURED_PRODUCTS = 10;
const FEATURED_PRODUCT_ORDER_OPTIONS = Array.from(
  { length: MAX_FEATURED_PRODUCTS },
  (_, index) => index + 1,
);

function parsePositiveIntOrNull(raw: string): number | null | "invalid" {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+$/.test(trimmed)) return "invalid";
  const num = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(num) || num <= 0) return "invalid";
  return num;
}

function splitCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<ProductCategoryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");
  const [searchQuery, setSearchQuery] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      const list = await adminListProductCategories();
      setCategories(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminListProducts({
        status: statusFilter || undefined,
        q: searchQuery.trim() || undefined,
        page: 1,
        pageSize: 100,
      });
      setProducts(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  // Pick up AI product draft handoff from /admin/ai
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("fromAi") !== "1") return;
    const raw = window.sessionStorage.getItem(AI_PRODUCT_DRAFT_STORAGE_KEY);
    if (!raw) return;

    try {
      const draft = JSON.parse(raw) as AiProductDraftOutput;
      window.sessionStorage.removeItem(AI_PRODUCT_DRAFT_STORAGE_KEY);
      const skuPrefix = draft.suggestedSkuPrefix?.trim() || "EX-AI";
      const suffix = String(Date.now()).slice(-4);
      const draftCat = draft.category?.trim() || "";
      setEditingProduct(null);
      setForm({
        sku: `${skuPrefix}-${suffix}`,
        slug: "",
        titleEn: draft.titleEn ?? "",
        titleZh: draft.titleZh ?? "",
        category: draftCat || (categories[0]?.name ?? "Workstations"),
        descriptionEn: draft.descriptionEn ?? "",
        descriptionZh: draft.descriptionZh ?? "",
        lengthMm: "",
        widthMm: "",
        heightMm: "",
        materialsText: (draft.materials ?? []).join(", "),
        colorsText: (draft.colors ?? []).join(", "),
        unit: draft.suggestedUnit ?? "no.",
        priceHkd: "",
        status: "DRAFT",
        isFeatured: false,
        sortOrder: "100",
      });
      setPendingFiles([]);
      setModalOpen(true);
      setNotice("已載入 AI 產品草稿，請選擇分類並填寫 HK$ 單價後儲存。");
    } catch {
      // ignore invalid draft
    }
  }, [categories]);

  function openCreateModal() {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name ?? EMPTY_FORM.category,
    });
    setPendingFiles([]);
    setError(null);
    setModalOpen(true);
  }

  function openCategoryModal() {
    setNewCategoryName("");
    setCategoryError(null);
    setCategoryModalOpen(true);
  }

  async function handleCreateCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryError("請輸入產品分類名稱 / Enter a category name.");
      return;
    }

    setSavingCategory(true);
    setCategoryError(null);
    try {
      const created = await adminCreateProductCategory(trimmed);
      setNewCategoryName("");
      await loadCategories();
      if (modalOpen) {
        setForm((prev) => ({ ...prev, category: created.name }));
      }
      setNotice(`已新增產品分類「${created.name}」`);
    } catch (err) {
      setCategoryError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleDeleteCategory(cat: ProductCategoryDto) {
    setDeletingCategoryId(cat.id);
    setCategoryError(null);
    try {
      await adminDeleteProductCategory(cat.id);
      await loadCategories();
      setNotice(`已刪除產品分類「${cat.name}」`);
    } catch (err) {
      setCategoryError(err instanceof Error ? err.message : "Failed to delete category");
    } finally {
      setDeletingCategoryId(null);
    }
  }

  function openEditModal(product: ProductDto) {
    setEditingProduct(product);
    setForm({
      sku: product.sku,
      slug: product.slug,
      titleEn: product.titleEn,
      titleZh: product.titleZh ?? "",
      category: product.category,
      descriptionEn: product.descriptionEn ?? "",
      descriptionZh: product.descriptionZh ?? "",
      lengthMm: product.lengthMm ? String(product.lengthMm) : "",
      widthMm: product.widthMm ? String(product.widthMm) : "",
      heightMm: product.heightMm ? String(product.heightMm) : "",
      materialsText: product.materials.join(", "),
      colorsText: product.colors.join(", "),
      unit: product.unit,
      priceHkd: centsToHkdInput(product.unitPriceCents),
      status: product.status,
      isFeatured: Boolean(product.isFeatured),
      sortOrder: String(product.sortOrder ?? 100),
    });
    setPendingFiles([]);
    setError(null);
    setModalOpen(true);
  }

  async function handleSaveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const unitPriceCents = hkdInputToCents(form.priceHkd);
    if (unitPriceCents === null) {
      setError("請輸入有效的港幣單價（例如 1400 或 1400.50）/ Enter a valid HKD price.");
      return;
    }

    const lengthMm = parsePositiveIntOrNull(form.lengthMm);
    const widthMm = parsePositiveIntOrNull(form.widthMm);
    const heightMm = parsePositiveIntOrNull(form.heightMm);
    if (lengthMm === "invalid" || widthMm === "invalid" || heightMm === "invalid") {
      setError("長、闊、高尺寸必須為大於 0 的整數 (mm) / Dimensions must be positive integers.");
      return;
    }

    const trimmedOrder = form.sortOrder.trim();
    let parsedOrder = 100;
    if (form.isFeatured) {
      parsedOrder = /^\d+$/.test(trimmedOrder) ? Number.parseInt(trimmedOrder, 10) : NaN;
      if (
        !Number.isSafeInteger(parsedOrder) ||
        parsedOrder < 1 ||
        parsedOrder > MAX_FEATURED_PRODUCTS
      ) {
        setError(
          `顯示次序必須為 1 至 ${MAX_FEATURED_PRODUCTS} / Sort order must be between 1 and ${MAX_FEATURED_PRODUCTS}.`,
        );
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        sku: form.sku.trim(),
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
        titleEn: form.titleEn.trim(),
        titleZh: form.titleZh.trim() || null,
        category: form.category.trim(),
        descriptionEn: form.descriptionEn.trim() || null,
        descriptionZh: form.descriptionZh.trim() || null,
        lengthMm,
        widthMm,
        heightMm,
        materials: splitCommaList(form.materialsText),
        colors: splitCommaList(form.colorsText),
        unit: form.unit.trim() || "no.",
        unitPriceCents,
        status: form.status,
        isFeatured: form.isFeatured,
        sortOrder: parsedOrder,
      };

      let saved = editingProduct
        ? await adminUpdateProduct(editingProduct.id, payload)
        : await adminCreateProduct(payload);

      if (pendingFiles.length > 0) {
        saved = await adminUploadProductImages(saved.id, pendingFiles);
      }

      setNotice(
        editingProduct
          ? `已更新產品 ${saved.sku} / Updated ${saved.sku}`
          : `已新增產品 ${saved.sku} / Created ${saved.sku}`,
      );
      setModalOpen(false);
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(product: ProductDto) {
    setError(null);
    setNotice(null);
    try {
      await adminArchiveProduct(product.id);
      setNotice(`已封存產品 ${product.sku} (ARCHIVED)`);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to archive product");
    }
  }

  async function handleUploadMoreImages(files: FileList | null) {
    if (!editingProduct || !files || files.length === 0) return;
    setUploadingImages(true);
    setError(null);
    try {
      const updated = await adminUploadProductImages(editingProduct.id, Array.from(files));
      setEditingProduct(updated);
      setNotice(`已上載 ${files.length} 張產品圖片`);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingImages(false);
    }
  }

  async function handleRemoveImage(key: string) {
    if (!editingProduct) return;
    setError(null);
    try {
      const updated = await adminDeleteProductImage(editingProduct.id, key);
      setEditingProduct(updated);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove image");
    }
  }

  const featuredCount = products.filter((item) => item.isFeatured).length;

  async function handleToggleFeatured(product: ProductDto) {
    setError(null);
    setNotice(null);

    const nextFeatured = !product.isFeatured;
    if (nextFeatured && featuredCount >= MAX_FEATURED_PRODUCTS) {
      setError(
        `首頁精選產品最多只可選擇 ${MAX_FEATURED_PRODUCTS} 個，請先取消其中一個再設定。`,
      );
      return;
    }

    const nextSortOrder = nextFeatured
      ? product.sortOrder >= 1 && product.sortOrder <= MAX_FEATURED_PRODUCTS
        ? product.sortOrder
        : Math.min(MAX_FEATURED_PRODUCTS, featuredCount + 1)
      : 100;

    try {
      const updated = await adminUpdateProduct(product.id, {
        isFeatured: nextFeatured,
        sortOrder: nextSortOrder,
      });
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? updated : item)),
      );
      setNotice(
        updated.isFeatured
          ? `已將 ${updated.sku} 設為首頁精選產品（第 ${updated.sortOrder} 位）`
          : `已取消 ${updated.sku} 的首頁精選標記`,
      );
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update featured flag");
    }
  }

  async function handleSetCover(key: string) {
    if (!editingProduct) return;
    setError(null);
    try {
      const updated = await adminSetProductCoverImage(editingProduct.id, key);
      setEditingProduct(updated);
      setNotice("已更新主要封面圖片 / Cover image updated");
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set cover image");
    }
  }

  return (
    <AdminShell
      titleZh="產品管理"
      titleEn="Products"
      subtitle={`共 ${total} 項產品 · 首頁精選輪播：${featuredCount} / ${MAX_FEATURED_PRODUCTS}（數字 1–${MAX_FEATURED_PRODUCTS}）· 單價請直接輸入港幣`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCategoryModal}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-neutral-200 hover:border-orange-500/50 hover:text-orange-300"
          >
            <Tags className="h-3.5 w-3.5 text-orange-400" />
            <span>管理產品分類 / Categories ({categories.length})</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
          >
            <Plus className="h-4 w-4" />
            <span>新增產品 / Add Product</span>
          </button>
        </div>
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
            placeholder="搜尋 SKU、名稱或分類 / Search..."
            className="w-full rounded-md border border-neutral-800 bg-neutral-900 py-2 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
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
          {PRODUCT_STATUS_VALUES.map((st) => (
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
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
          <span>載入產品中...</span>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-800 bg-neutral-900 p-10 text-center text-sm text-neutral-400">
          找不到產品資料，請點擊右上角「新增產品」建立。
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-800 bg-black/60 text-xs text-neutral-400 uppercase">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">產品名稱 / Title</th>
                <th className="px-4 py-3">分類 / Category</th>
                <th className="px-4 py-3">單價 / Price</th>
                <th className="px-4 py-3">首頁展示 &amp; 次序</th>
                <th className="px-4 py-3">狀態 / Status</th>
                <th className="px-4 py-3 text-right">操作 / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-neutral-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-neutral-300">{product.sku}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{product.titleEn}</div>
                    {product.titleZh && (
                      <div className="text-xs text-neutral-400">{product.titleZh}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-300">{product.category}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-orange-400">
                    {formatHkdFromCents(product.unitPriceCents)}
                    <span className="ml-1 text-xs font-normal text-neutral-400">
                      / {product.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleFeatured(product)}
                        title="切換是否於首頁精選展示"
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                          product.isFeatured
                            ? "border-orange-500/40 bg-orange-500/20 text-orange-300"
                            : "border-neutral-800 bg-neutral-950 text-neutral-500 hover:border-orange-500/40 hover:text-orange-300"
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${product.isFeatured ? "fill-current" : ""}`}
                        />
                        <span>{product.isFeatured ? "首頁精選" : "設為精選"}</span>
                      </button>
                      <span className="font-mono text-[11px] text-neutral-400">
                        {product.isFeatured ? `第 ${product.sortOrder} 位` : "—"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                        product.status === "ACTIVE"
                          ? "border border-orange-500/30 bg-orange-500/15 text-orange-400"
                          : product.status === "DRAFT"
                            ? "bg-neutral-800 text-neutral-300"
                            : "bg-red-950/60 text-red-300"
                      }`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1 rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1 text-xs text-neutral-200 hover:border-orange-500/60 hover:text-orange-400"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>編輯</span>
                      </button>
                      {product.status !== "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() => handleArchive(product)}
                          className="inline-flex items-center gap-1 rounded border border-neutral-800 bg-neutral-950 px-2.5 py-1 text-xs text-neutral-400 hover:border-red-500/50 hover:text-red-300"
                        >
                          <Archive className="h-3.5 w-3.5" />
                          <span>下架</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 py-8 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h2 className="text-base font-semibold text-white">
                {editingProduct
                  ? `編輯產品 ${editingProduct.sku} / Edit Product`
                  : "新增產品 / Create Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    SKU 編號 *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="EX-WKS-1500"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-neutral-300">
                      分類 / Category *
                    </label>
                    <button
                      type="button"
                      onClick={openCategoryModal}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-orange-400 hover:text-orange-300"
                    >
                      <FolderPlus className="h-3 w-3" />
                      <span>新增分類</span>
                    </button>
                  </div>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    {categories.length === 0 && (
                      <option value={form.category || "Workstations"}>
                        {form.category || "Workstations"}
                      </option>
                    )}
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                    {form.category &&
                      !categories.some((cat) => cat.name === form.category) && (
                        <option value={form.category}>{form.category} (自訂)</option>
                      )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    上架狀態 / Status *
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as ProductStatus })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    <option value="ACTIVE">ACTIVE (公開顯示)</option>
                    <option value="DRAFT">DRAFT (草稿)</option>
                    <option value="ARCHIVED">ARCHIVED (已下架)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    英文名稱 / English Title *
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
                    中文名稱 / Chinese Title
                  </label>
                  <input
                    type="text"
                    value={form.titleZh}
                    onChange={(e) => setForm({ ...form, titleZh: e.target.value })}
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    單價 (HK$) / Unit Price HKD *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.priceHkd}
                    onChange={(e) => setForm({ ...form, priceHkd: e.target.value })}
                    placeholder="e.g. 1400 or 1400.50"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    計價單位 / Unit *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="no. / set / Job."
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    高 / Height (mm)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.heightMm}
                    onChange={(e) => setForm({ ...form, heightMm: e.target.value })}
                    placeholder="e.g. 750"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    長 / Length (mm)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.lengthMm}
                    onChange={(e) => setForm({ ...form, lengthMm: e.target.value })}
                    placeholder="e.g. 1500"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    闊 / Width (mm)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.widthMm}
                    onChange={(e) => setForm({ ...form, widthMm: e.target.value })}
                    placeholder="e.g. 800"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    物料（逗號分隔）/ Materials (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.materialsText}
                    onChange={(e) => setForm({ ...form, materialsText: e.target.value })}
                    placeholder="Melamine, Steel, Fabric"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300">
                    顏色（逗號分隔）/ Colors (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.colorsText}
                    onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                    placeholder="White, Matte Black, Light Blue"
                    className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300">
                  英文描述 / English Description (選填)
                </label>
                <textarea
                  rows={3}
                  value={form.descriptionEn}
                  onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300">
                  中文描述 / Chinese Description
                </label>
                <textarea
                  rows={2}
                  value={form.descriptionZh}
                  onChange={(e) => setForm({ ...form, descriptionZh: e.target.value })}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Home Featured & Display Order */}
              <div className="grid gap-4 rounded-lg border border-neutral-800 bg-neutral-950 p-4 sm:grid-cols-2 sm:items-center">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-neutral-200">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      const currentNum = Number.parseInt(form.sortOrder, 10);
                      const validOrder =
                        currentNum >= 1 && currentNum <= MAX_FEATURED_PRODUCTS
                          ? String(currentNum)
                          : String(Math.min(MAX_FEATURED_PRODUCTS, featuredCount + 1));
                      setForm({
                        ...form,
                        isFeatured: checked,
                        sortOrder: checked ? validOrder : "100",
                      });
                    }}
                    className="h-4 w-4 accent-orange-500"
                  />
                  <span>
                    ★ 設為首頁精選產品（最多 {MAX_FEATURED_PRODUCTS} 個）
                  </span>
                </label>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <label className="text-xs font-medium text-neutral-300">
                    顯示次序 (1–{MAX_FEATURED_PRODUCTS})
                  </label>
                  <select
                    disabled={!form.isFeatured}
                    value={
                      form.isFeatured
                        ? Number.parseInt(form.sortOrder, 10) >= 1 &&
                          Number.parseInt(form.sortOrder, 10) <= MAX_FEATURED_PRODUCTS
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
                      FEATURED_PRODUCT_ORDER_OPTIONS.map((num) => (
                        <option key={num} value={String(num)}>
                          第 {num} 位
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* Images Section */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-300">
                    產品圖片 / Product Images (JPEG / PNG / WebP)
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-medium text-orange-300 hover:bg-orange-500/25">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>
                      {uploadingImages
                        ? "上載中..."
                        : editingProduct
                          ? "上載新圖片 / Upload Images"
                          : "選擇圖片 (儲存後自動上載)"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        if (editingProduct) {
                          void handleUploadMoreImages(e.target.files);
                        } else if (e.target.files) {
                          setPendingFiles(Array.from(e.target.files));
                        }
                      }}
                    />
                  </label>
                </div>

                {!editingProduct && pendingFiles.length > 0 && (
                  <p className="mt-2 text-xs text-orange-400">
                    已選擇 {pendingFiles.length} 張圖片，按「確認儲存」後將自動上載。
                  </p>
                )}

                {editingProduct && editingProduct.imageUrls.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {editingProduct.imageUrls.map((url, idx) => {
                      const key = editingProduct.imageKeys[idx];
                      const isCover =
                        key !== undefined &&
                        (editingProduct.coverImageKey
                          ? key === editingProduct.coverImageKey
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
                  <span>{editingProduct ? "儲存更新 / Save Changes" : "建立產品 / Create"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Manager Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-neutral-800 bg-neutral-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  管理產品分類 / Manage Categories
                </h2>
                <p className="mt-0.5 text-xs text-neutral-400">
                  新增或移除產品種類，儲存於 SQL `product_categories` 資料表。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {categoryError && (
              <div className="mt-4 rounded-md border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
                {categoryError}
              </div>
            )}

            <form onSubmit={handleCreateCategory} className="mt-4 flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="輸入新產品分類名稱（例如：Reception Desks）"
                className="flex-1 rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingCategory}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400 disabled:opacity-60"
              >
                {savingCategory ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>新增分類</span>
              </button>
            </form>

            <div className="mt-5 divide-y divide-neutral-800 rounded-lg border border-neutral-800 bg-neutral-950">
              {categories.length === 0 ? (
                <div className="p-4 text-center text-xs text-neutral-500">
                  暫無產品分類，請上方新增。
                </div>
              ) : (
                categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{cat.name}</p>
                      <p className="text-[11px] text-neutral-500">
                        {cat.productCount} 項產品使用中
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={cat.productCount > 0 || deletingCategoryId === cat.id}
                      onClick={() => void handleDeleteCategory(cat)}
                      title={
                        cat.productCount > 0
                          ? "仍有產品使用此分類，無法刪除"
                          : "刪除此未使用的分類"
                      }
                      className="inline-flex items-center gap-1 rounded border border-neutral-800 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-300 hover:border-red-500/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {deletingCategoryId === cat.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                      <span>刪除</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
