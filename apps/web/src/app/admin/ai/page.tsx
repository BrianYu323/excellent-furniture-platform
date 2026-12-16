"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { AiProductDraftOutput, AiRfqDraftOutput } from "@repo/shared";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Package,
  Sparkles,
  Upload,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AI_PRODUCT_DRAFT_STORAGE_KEY,
  DOC_PREFILL_STORAGE_KEY,
  adminCreateProductDraftJob,
  adminCreateRfqParseJob,
  adminGetAiJob,
  type AiJobDetailDto,
} from "@/lib/admin-api";

export default function AdminAiWorkbenchPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"product" | "rfq">("product");
  const [files, setFiles] = useState<File[]>([]);
  const [textInput, setTextInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeJob, setActiveJob] = useState<AiJobDetailDto | null>(null);

  useEffect(() => {
    if (!activeJob) return;
    if (activeJob.displayStatus === "READY_FOR_REVIEW" || activeJob.displayStatus === "FAILED") {
      return;
    }

    const timer = window.setInterval(() => {
      adminGetAiJob(activeJob.id)
        .then((updated) => {
          setActiveJob(updated);
        })
        .catch(() => {});
    }, 2000);

    return () => window.clearInterval(timer);
  }, [activeJob]);

  async function runExtraction() {
    setError(null);

    if (files.length === 0 && !textInput.trim()) {
      setError("請至少上載一個檔案或輸入文字說明 / Please upload a file or enter text.");
      return;
    }

    setSubmitting(true);
    try {
      const accepted =
        tab === "product"
          ? await adminCreateProductDraftJob(files, textInput)
          : await adminCreateRfqParseJob(files, textInput);

      const initialDetail = await adminGetAiJob(accepted.id);
      setActiveJob(initialDetail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to queue AI job");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runExtraction();
  }

  function handleUseProductDraft(draft: AiProductDraftOutput) {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(AI_PRODUCT_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    router.push("/admin/products?fromAi=1");
  }

  function handleUseRfqDraft(draft: AiRfqDraftOutput) {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(
      DOC_PREFILL_STORAGE_KEY,
      JSON.stringify({
        salesRepName: draft.salesRepName ?? undefined,
        customerName: draft.customerName ?? undefined,
        customerAddress: draft.customerAddress ?? undefined,
        siteAddress: draft.siteAddress ?? undefined,
        customerAttn: draft.customerAttn ?? undefined,
        customerTel: draft.customerTel ?? undefined,
        customerEmail: draft.customerEmail ?? undefined,
        notes: draft.summary,
        items: draft.items.map((it) => ({
          itemType: it.itemType,
          description: it.description,
          dimensionsText: it.dimensionsText,
          quantity: it.quantity ?? 1,
          unit: it.unit ?? (it.itemType === "SERVICE" ? "Job." : "no."),
          unitPriceCents: 0,
        })),
      }),
    );
    router.push("/admin/documents?fromAi=1");
  }

  const isProductJob = activeJob?.jobType === "PRODUCT_DRAFT_FROM_MEDIA";
  const productDraft =
    isProductJob && activeJob?.parsedJson
      ? (activeJob.parsedJson as AiProductDraftOutput)
      : null;
  const rfqDraft =
    !isProductJob && activeJob?.parsedJson
      ? (activeJob.parsedJson as AiRfqDraftOutput)
      : null;

  return (
    <AdminShell
      titleZh="AI 智能草稿工作台"
      titleEn="AI Workbench"
      subtitle="支援產品相片／粵語語音整理產品規格，或解析客戶 RFQ PDF 成報價單明細（零金錢運算，價錢由同事手動核對填寫）"
    >
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setTab("product");
            setFiles([]);
            setTextInput("");
            setError(null);
            setActiveJob(null);
          }}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold transition-colors ${
            tab === "product"
              ? "bg-orange-500 text-neutral-950"
              : "border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>產品規格草擬 / Product Draft</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("rfq");
            setFiles([]);
            setTextInput("");
            setError(null);
            setActiveJob(null);
          }}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold transition-colors ${
            tab === "rfq"
              ? "bg-orange-500 text-neutral-950"
              : "border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-orange-500/50"
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>RFQ 報價解析 / RFQ Parse</span>
        </button>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-md border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6 lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-white">
            {tab === "product"
              ? "上載產品圖片或語音備忘 / Upload Media & Notes"
              : "上載客戶 RFQ PDF／圖片或貼上文字 / Upload RFQ"}
          </h2>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-neutral-700 bg-neutral-950 px-4 py-8 text-center transition-colors hover:border-orange-500/60">
            <Upload className="h-7 w-7 text-orange-400" />
            <span className="mt-2 text-xs font-medium text-neutral-200">
              {tab === "product"
                ? "選擇產品圖片 (最多 6 張) 及/或 1 段錄音"
                : "選擇 RFQ PDF 或圖片 (最多 5 個檔案)"}
            </span>
            <span className="mt-1 text-[11px] text-neutral-500">Max 10MB per file</span>
            <input
              type="file"
              multiple
              accept={
                tab === "product"
                  ? "image/jpeg,image/png,image/webp,audio/*"
                  : "application/pdf,image/jpeg,image/png,image/webp"
              }
              className="hidden"
              onChange={(e) => setFiles(e.target.files ? Array.from(e.target.files) : [])}
            />
          </label>

          {files.length > 0 && (
            <ul className="space-y-1 text-xs text-orange-300">
              {files.map((f, idx) => (
                <li key={`${f.name}-${idx}`} className="truncate">
                  • {f.name} ({Math.round(f.size / 1024)} KB)
                </li>
              ))}
            </ul>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-300">
              {tab === "product" ? "補充備註 / Notes" : "客戶查詢原文 / RFQ Text"}
            </label>
            <textarea
              rows={5}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                tab === "product"
                  ? "例如：40mm 辦公室屏風，1000x1500mm，白色鋁框配淺藍布面..."
                  : "貼上客戶電郵或 WhatsApp 報價要求..."
              }
              className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-orange-400 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>排隊處理中 / Queuing...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>開始 AI 解析 / Run AI Extraction</span>
              </>
            )}
          </button>
        </form>

        {/* Job Status & Structured Result */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6 lg:col-span-7">
          {!activeJob ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center text-xs text-neutral-500">
              <Sparkles className="h-8 w-8 text-orange-500/40" />
              <p className="mt-3">提交任務後，這裡會即時顯示處理進度及結構化結果。</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                <div>
                  <p className="font-mono text-xs text-neutral-400">Job: {activeJob.id}</p>
                  <p className="text-xs text-neutral-500">
                    Provider: {activeJob.provider} · Model: {activeJob.model} · Attempts:{" "}
                    {activeJob.attempts}/{activeJob.maxAttempts}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold ${
                    activeJob.displayStatus === "READY_FOR_REVIEW"
                      ? "border border-orange-500/40 bg-orange-500/15 text-orange-400"
                      : activeJob.displayStatus === "FAILED"
                        ? "border border-red-500/40 bg-red-950/60 text-red-300"
                        : "bg-neutral-800 text-neutral-200"
                  }`}
                >
                  {(activeJob.displayStatus === "QUEUED" ||
                    activeJob.displayStatus === "PROCESSING") && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {activeJob.displayStatus === "READY_FOR_REVIEW" && (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  <span>{activeJob.displayStatus}</span>
                </span>
              </div>

              {activeJob.errorMessage && (
                <div className="space-y-2.5 rounded-md border border-red-500/40 bg-red-950/60 p-3 text-xs text-red-200">
                  <p className="whitespace-pre-wrap break-words">{activeJob.errorMessage}</p>
                  {(files.length > 0 || textInput.trim().length > 0) && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void runExtraction()}
                      className="inline-flex items-center gap-1.5 rounded bg-orange-500 px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-orange-400 disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>重新嘗試解析 / Retry Extraction</span>
                    </button>
                  )}
                </div>
              )}

              {productDraft && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">
                      AI 產品草稿預覽 / Extracted Product Draft
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleUseProductDraft(productDraft)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
                    >
                      <span>帶入產品編輯器 / Create Product</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <pre className="max-h-96 overflow-auto rounded-lg border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-300">
                    {JSON.stringify(productDraft, null, 2)}
                  </pre>
                </div>
              )}

              {rfqDraft && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">
                      AI RFQ 解析結果 / Extracted RFQ Draft
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleUseRfqDraft(rfqDraft)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
                    >
                      <span>帶入報價單建立器 / Create Quotation</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <pre className="max-h-96 overflow-auto rounded-lg border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-300">
                    {JSON.stringify(rfqDraft, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
