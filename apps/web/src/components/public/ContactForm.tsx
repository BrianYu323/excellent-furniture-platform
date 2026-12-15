"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { submitInquiry, type SubmitInquiryResponse } from "@/lib/api";

interface ContactFormProps {
  initialMessage?: string;
}

interface FormState {
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  siteAddress: string;
  message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ initialMessage = "" }: ContactFormProps) {
  const [form, setForm] = useState<FormState>({
    companyName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    siteAddress: "",
    message: initialMessage,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmitInquiryResponse | null>(null);

  function updateField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function validateForm(): string | null {
    const contactName = form.contactName.trim();
    const contactEmail = form.contactEmail.trim();
    const contactPhone = form.contactPhone.trim();
    const message = form.message.trim();

    if (!contactName) {
      return "請填寫聯絡人姓名 / Please enter your contact name.";
    }
    if (!contactEmail && !contactPhone) {
      return "請填寫電郵或聯絡電話（最少一項） / Please provide either an email address or a phone number.";
    }
    if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) {
      return "電郵格式不正確 / Please enter a valid email address.";
    }
    if (!message) {
      return "請填寫查詢內容或報價需求 / Please describe your office furniture or project inquiry.";
    }
    if (message.length > 5000) {
      return "查詢內容不能超過 5,000 字元 / Message must be 5,000 characters or fewer.";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await submitInquiry({
        companyName: form.companyName.trim() || undefined,
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim() || undefined,
        contactPhone: form.contactPhone.trim() || undefined,
        siteAddress: form.siteAddress.trim() || undefined,
        message: form.message.trim(),
      });
      setSubmitted(result);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "提交查詢失敗，請稍後再試或致電 2545 0405 / Failed to submit inquiry.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-lg border border-orange-500/40 bg-orange-950/30 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-orange-400" />
          <div>
            <h3 className="text-lg font-semibold text-white">
              已收到您的報價查詢 / Inquiry Received
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-300">
              多謝聯絡卓越辦公家俬有限公司。我們的營業顧問將盡快回覆並跟進您的需求。
              <br />
              Thank you for contacting Excellent Office Furniture Limited. Our team will
              review your requirements and respond shortly.
            </p>
            <div className="mt-4 rounded-md border border-neutral-800 bg-neutral-950 px-4 py-3 text-xs text-neutral-300">
              <div>
                <span className="font-medium text-neutral-400">參考編號 / Reference ID: </span>
                <span className="font-mono font-semibold text-white">{submitted.id}</span>
              </div>
              <div className="mt-1">
                <span className="font-medium text-neutral-400">狀態 / Status: </span>
                <span className="font-medium text-orange-400">{submitted.status}</span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setForm({
                    companyName: "",
                    contactName: "",
                    contactEmail: "",
                    contactPhone: "",
                    siteAddress: "",
                    message: "",
                  });
                }}
                className="rounded-md border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-800"
              >
                提交另一項查詢 / Submit Another Inquiry
              </button>
              <Link
                href="/products"
                className="rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400"
              >
                瀏覽產品目錄 / Browse Products
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contactName"
            className="block text-sm font-medium text-neutral-200"
          >
            聯絡人姓名 / Contact Name <span className="text-orange-400">*</span>
          </label>
          <input
            id="contactName"
            name="contactName"
            type="text"
            required
            value={form.contactName}
            onChange={(e) => updateField("contactName", e.target.value)}
            placeholder="e.g. Mr. Chan / 陳先生"
            className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="companyName"
            className="block text-sm font-medium text-neutral-200"
          >
            公司名稱 / Company Name
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            value={form.companyName}
            onChange={(e) => updateField("companyName", e.target.value)}
            placeholder="e.g. ABC Holdings Limited"
            className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contactEmail"
            className="block text-sm font-medium text-neutral-200"
          >
            電郵地址 / Email
          </label>
          <input
            id="contactEmail"
            name="contactEmail"
            type="email"
            value={form.contactEmail}
            onChange={(e) => updateField("contactEmail", e.target.value)}
            placeholder="name@company.com.hk"
            className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contactPhone"
            className="block text-sm font-medium text-neutral-200"
          >
            聯絡電話 / Phone
          </label>
          <input
            id="contactPhone"
            name="contactPhone"
            type="tel"
            value={form.contactPhone}
            onChange={(e) => updateField("contactPhone", e.target.value)}
            placeholder="e.g. 2545 0405 / 9xxx xxxx"
            className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
          />
        </div>
      </div>

      <p className="text-xs text-neutral-400">
        * 請填寫電郵或電話最少一項，以便我們回覆報價 / At least one of Email or Phone is
        required.
      </p>

      <div>
        <label
          htmlFor="siteAddress"
          className="block text-sm font-medium text-neutral-200"
        >
          送貨或工程地址 / Delivery or Site Address
        </label>
        <input
          id="siteAddress"
          name="siteAddress"
          type="text"
          value={form.siteAddress}
          onChange={(e) => updateField("siteAddress", e.target.value)}
          placeholder="e.g. Unit 1203, Kwun Tong / Central / Quarry Bay"
          className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-neutral-200">
          查詢內容及數量需求 / Project Details &amp; Quantity{" "}
          <span className="text-orange-400">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          maxLength={5000}
          value={form.message}
          onChange={(e) => updateField("message", e.target.value)}
          placeholder="請簡述所需辦公家俬型號、尺寸、數量或上門度尺安排 / Please share product models, approximate dimensions, quantities, or site measurement requests..."
          className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-neutral-400">
          All quotations are issued in HKD with clear specification snapshots.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-orange-500 px-6 py-3 text-sm font-semibold text-neutral-950 shadow-xs transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>提交中 / Submitting...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>遞交報價查詢 / Send Inquiry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
