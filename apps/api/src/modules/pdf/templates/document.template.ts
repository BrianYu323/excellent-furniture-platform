import {
  formatHkdFromCents,
  type CompanySnapshot,
  type DocType,
} from "@repo/shared";

export interface DocumentTemplateItem {
  itemType: "PRODUCT" | "SERVICE" | "NOTE";
  sortOrder: number;
  description: string;
  dimensionsText?: string | null;
  quantity?: number | null;
  unit?: string | null;
  unitPriceCents?: number | null;
  lineTotalCents?: number | null;
}

export interface DocumentTemplateView {
  docNumber: string;
  docType: DocType;
  issueDate: Date | string;
  salesRepName: string;
  customerName: string;
  customerAddress: string;
  siteAddress?: string | null;
  customerAttn?: string | null;
  customerTel?: string | null;
  company: CompanySnapshot;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  validityTerms: string;
  deliveryTerms: string;
  paymentTerms: string;
  items: readonly DocumentTemplateItem[];
}

const MONTH_ABBREVIATIONS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const HONG_KONG_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Hong_Kong",
  year: "numeric",
  month: "numeric",
  day: "2-digit",
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatIssueDateHk(issueDate: Date | string): string {
  const date = issueDate instanceof Date ? issueDate : new Date(issueDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = HONG_KONG_DATE_FORMATTER.formatToParts(date);
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const monthNum = Number(parts.find((part) => part.type === "month")?.value ?? "0");
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const monthAbbr = MONTH_ABBREVIATIONS[monthNum - 1] ?? "";

  if (!day || !monthAbbr || !year) {
    return "";
  }

  return `${day} ${monthAbbr}. ${year}`;
}

function renderLogoSvg(): string {
  return `<svg class="logo-svg" viewBox="0 0 60 60" width="54" height="54" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Excellent Office Furniture Logo">
  <rect x="2" y="2" width="16" height="16" fill="#ffffff" stroke="#111111" stroke-width="1.6"/>
  <rect x="22" y="2" width="16" height="16" fill="#e5e7eb" stroke="#111111" stroke-width="1.6"/>
  <rect x="42" y="2" width="16" height="16" fill="#ffffff" stroke="#111111" stroke-width="1.6"/>
  <rect x="2" y="22" width="16" height="16" fill="#e5e7eb" stroke="#111111" stroke-width="1.6"/>
  <rect x="22" y="22" width="16" height="16" fill="#111111" stroke="#111111" stroke-width="1.6"/>
  <rect x="42" y="22" width="16" height="16" fill="#e5e7eb" stroke="#111111" stroke-width="1.6"/>
  <rect x="2" y="42" width="16" height="16" fill="#ffffff" stroke="#111111" stroke-width="1.6"/>
  <rect x="22" y="42" width="16" height="16" fill="#e5e7eb" stroke="#111111" stroke-width="1.6"/>
  <rect x="42" y="42" width="16" height="16" fill="#ffffff" stroke="#111111" stroke-width="1.6"/>
  <line x1="18" y1="10" x2="22" y2="10" stroke="#111111" stroke-width="1.6"/>
  <line x1="38" y1="10" x2="42" y2="10" stroke="#111111" stroke-width="1.6"/>
  <line x1="10" y1="18" x2="10" y2="22" stroke="#111111" stroke-width="1.6"/>
  <line x1="30" y1="18" x2="30" y2="22" stroke="#111111" stroke-width="1.6"/>
  <line x1="50" y1="18" x2="50" y2="22" stroke="#111111" stroke-width="1.6"/>
  <line x1="18" y1="30" x2="22" y2="30" stroke="#111111" stroke-width="1.6"/>
  <line x1="38" y1="30" x2="42" y2="30" stroke="#111111" stroke-width="1.6"/>
  <line x1="10" y1="38" x2="10" y2="42" stroke="#111111" stroke-width="1.6"/>
  <line x1="30" y1="38" x2="30" y2="42" stroke="#111111" stroke-width="1.6"/>
  <line x1="50" y1="38" x2="50" y2="42" stroke="#111111" stroke-width="1.6"/>
  <line x1="18" y1="50" x2="22" y2="50" stroke="#111111" stroke-width="1.6"/>
  <line x1="38" y1="50" x2="42" y2="50" stroke="#111111" stroke-width="1.6"/>
  <text x="30" y="33.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" fill="#ffffff" letter-spacing="0.4">EX</text>
</svg>`;
}

function renderItemRows(
  items: readonly DocumentTemplateItem[],
  siteAddress?: string | null,
): string {
  const rows: string[] = [];
  const trimmedSiteAddress = siteAddress?.trim();

  if (trimmedSiteAddress) {
    rows.push(`<tr class="item-row">
      <td class="col-item"></td>
      <td class="col-desc"><span class="site-address-line">Site Address : ${escapeHtml(trimmedSiteAddress)}</span></td>
      <td class="col-qty"></td>
      <td class="col-price"></td>
      <td class="col-amount"></td>
    </tr>`);
  }

  const sortedItems = [...items].sort((a, b) => a.sortOrder - b.sortOrder);

  for (const item of sortedItems) {
    if (item.itemType === "NOTE") {
      rows.push(`<tr class="item-row note-row">
        <td class="col-item"></td>
        <td class="col-desc"><div class="note-text pre-line">${escapeHtml(item.description)}</div></td>
        <td class="col-qty"></td>
        <td class="col-price"></td>
        <td class="col-amount"></td>
      </tr>`);
      continue;
    }

    const defaultUnit = item.itemType === "SERVICE" ? "Job." : "no.";
    const unitLabel = item.unit?.trim() ? item.unit.trim() : defaultUnit;
    const qtyText =
      item.quantity !== null && item.quantity !== undefined
        ? `${item.quantity} ${unitLabel}`
        : "";
    const unitPriceText =
      item.unitPriceCents !== null && item.unitPriceCents !== undefined
        ? formatHkdFromCents(item.unitPriceCents)
        : "";
    const lineTotalText =
      item.lineTotalCents !== null && item.lineTotalCents !== undefined
        ? formatHkdFromCents(item.lineTotalCents)
        : "";

    const dimensionsBlock = item.dimensionsText?.trim()
      ? `<div class="item-dimensions pre-line">${escapeHtml(item.dimensionsText.trim())}</div>`
      : "";

    rows.push(`<tr class="item-row">
      <td class="col-item"></td>
      <td class="col-desc">
        <div class="item-desc pre-line">${escapeHtml(item.description)}</div>
        ${dimensionsBlock}
      </td>
      <td class="col-qty">${escapeHtml(qtyText)}</td>
      <td class="col-price">${escapeHtml(unitPriceText)}</td>
      <td class="col-amount">${escapeHtml(lineTotalText)}</td>
    </tr>`);
  }

  return rows.join("\n");
}

function renderTotalsRows(view: DocumentTemplateView): string {
  const rows: string[] = [];

  if (view.discountCents > 0) {
    rows.push(`<tr class="totals-row totals-divider">
      <td class="col-item"></td>
      <td colspan="3" class="totals-label">Subtotal:</td>
      <td class="totals-value">${escapeHtml(formatHkdFromCents(view.subtotalCents))}</td>
    </tr>`);
    rows.push(`<tr class="totals-row">
      <td class="col-item"></td>
      <td colspan="3" class="totals-label">Discount:</td>
      <td class="totals-value">-${escapeHtml(formatHkdFromCents(view.discountCents))}</td>
    </tr>`);
    rows.push(`<tr class="totals-row totals-final">
      <td class="col-item"></td>
      <td colspan="3" class="totals-label">Total Amount:</td>
      <td class="totals-value">${escapeHtml(formatHkdFromCents(view.totalCents))}</td>
    </tr>`);
  } else {
    rows.push(`<tr class="totals-row totals-divider totals-final">
      <td class="col-item"></td>
      <td colspan="3" class="totals-label">Total Amount:</td>
      <td class="totals-value">${escapeHtml(formatHkdFromCents(view.totalCents))}</td>
    </tr>`);
  }

  return rows.join("\n");
}

/**
 * Deterministically renders an A4-ready HTML document for Quotations, Invoices, and Receipts.
 * Uses only pre-computed integer-cent values and escapes all dynamic strings.
 */
export function renderDocumentHtml(view: DocumentTemplateView): string {
  const formattedDate = formatIssueDateHk(view.issueDate);
  const attnRow = view.customerAttn?.trim()
    ? `<tr>
        <td class="meta-label">Attn :</td>
        <td class="meta-value">${escapeHtml(view.customerAttn.trim())}</td>
      </tr>`
    : "";
  const telRow = view.customerTel?.trim()
    ? `<tr>
        <td class="meta-label">Tel :</td>
        <td class="meta-value">${escapeHtml(view.customerTel.trim())}</td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(view.docNumber)} - ${escapeHtml(view.docType)}</title>
  <style>
    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #111111;
      font-family: "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", Arial, sans-serif;
      font-size: 11px;
      line-height: 1.45;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .page {
      width: 100%;
    }

    .pre-line {
      white-space: pre-line;
    }

    /* Letterhead */
    .letterhead {
      padding-bottom: 8px;
      border-bottom: 1.5px solid #111111;
      margin-bottom: 14px;
    }

    .letterhead-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }

    .letterhead-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .logo-svg {
      flex-shrink: 0;
      display: block;
    }

    .company-identity {
      min-width: 0;
    }

    .company-name-en {
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0.4px;
      line-height: 1.2;
      color: #111111;
    }

    .company-address {
      margin-top: 3px;
      font-size: 10px;
      line-height: 1.35;
      color: #222222;
    }

    .company-phone {
      flex-shrink: 0;
      align-self: flex-start;
      padding-top: 2px;
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
      color: #111111;
    }

    /* Metadata Block */
    .metadata-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      margin-bottom: 16px;
    }

    .meta-left {
      flex: 1 1 58%;
      min-width: 0;
    }

    .meta-right {
      flex: 0 0 36%;
      min-width: 195px;
    }

    .customer-to-block {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }

    .customer-to-label {
      width: 44px;
      flex-shrink: 0;
      font-weight: 600;
    }

    .customer-to-details {
      flex: 1;
      min-width: 0;
    }

    .customer-name {
      font-weight: 600;
    }

    .customer-address {
      margin-top: 2px;
    }

    .meta-table {
      width: 100%;
      border-collapse: collapse;
    }

    .meta-left .meta-table {
      margin-top: 6px;
    }

    .meta-table td {
      padding: 1.5px 0;
      vertical-align: top;
    }

    .meta-left .meta-label {
      width: 54px;
      font-weight: 600;
      white-space: nowrap;
    }

    .meta-right .meta-label {
      width: 54px;
      font-weight: 600;
      white-space: nowrap;
    }

    .meta-value {
      word-break: break-word;
    }

    /* Document Title */
    .doc-title {
      text-align: center;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 1.6px;
      text-transform: uppercase;
      text-decoration: underline;
      text-underline-offset: 3px;
      margin: 8px 0 14px;
    }

    /* Line Items Table */
    .items-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }

    .items-table thead th {
      padding: 5px 6px 6px;
      font-size: 11px;
      font-weight: 700;
      border-bottom: 1.5px solid #111111;
      vertical-align: bottom;
    }

    .items-table .col-item {
      width: 7%;
      text-align: left;
    }

    .items-table .col-desc {
      width: 51%;
      text-align: left;
    }

    .items-table .col-qty {
      width: 12%;
      text-align: center;
    }

    .items-table .col-price {
      width: 15%;
      text-align: right;
    }

    .items-table .col-amount {
      width: 15%;
      text-align: right;
    }

    .item-row {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .items-table tbody td {
      padding: 6px 6px;
      vertical-align: top;
    }

    .site-address-line {
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .note-text {
      font-weight: 700;
    }

    .item-dimensions {
      margin-top: 2px;
    }

    /* Totals Footer */
    .totals-row td {
      padding-top: 6px;
      padding-bottom: 3px;
      vertical-align: middle;
    }

    .totals-divider td:not(.col-item) {
      border-top: 1.5px solid #111111;
      padding-top: 8px;
    }

    .totals-label {
      text-align: right;
      padding-right: 10px;
      font-weight: 700;
    }

    .totals-value {
      text-align: right;
      padding-right: 6px;
      font-weight: 700;
      white-space: nowrap;
    }

    .totals-final .totals-value {
      border-bottom: 3px double #111111;
      padding-bottom: 4px;
    }

    /* Commercial Terms */
    .terms-section {
      margin-top: 22px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .terms-title {
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
      margin-bottom: 6px;
    }

    .terms-table {
      border-collapse: collapse;
      width: 100%;
    }

    .terms-table td {
      padding: 2px 0;
      vertical-align: top;
    }

    .terms-key {
      width: 72px;
      white-space: nowrap;
    }

    .terms-colon {
      width: 14px;
      text-align: center;
    }

    .terms-delivery {
      font-weight: 700;
    }

    .currency-note {
      margin-top: 8px;
      padding-left: 86px;
    }

    /* Dual Signature Blocks */
    .signatures {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 48px;
      margin-top: 28px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .signature-block {
      flex: 1 1 50%;
    }

    .signature-heading {
      font-weight: 600;
      min-height: 18px;
    }

    .signature-space {
      height: 64px;
    }

    .signature-rule {
      border-top: 1px solid #111111;
      padding-top: 5px;
      font-size: 10.5px;
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="letterhead">
      <div class="letterhead-top">
        <div class="letterhead-brand">
          ${renderLogoSvg()}
          <div class="company-identity">
            <div class="company-name-en">${escapeHtml(view.company.nameEn)}</div>
            <div class="company-address pre-line">${escapeHtml(view.company.addressEn)}</div>
          </div>
        </div>
        <div class="company-phone">Tel: ${escapeHtml(view.company.phone)}</div>
      </div>
    </header>

    <section class="metadata-grid">
      <div class="meta-left">
        <div class="customer-to-block">
          <div class="customer-to-label">To:</div>
          <div class="customer-to-details">
            <div class="customer-name">${escapeHtml(view.customerName)}</div>
            <div class="customer-address pre-line">${escapeHtml(view.customerAddress)}</div>
          </div>
        </div>
        ${
          attnRow || telRow
            ? `<table class="meta-table">
                <tbody>
                  ${attnRow}
                  ${telRow}
                </tbody>
              </table>`
            : ""
        }
      </div>

      <div class="meta-right">
        <table class="meta-table">
          <tbody>
            <tr>
              <td class="meta-label">Date :</td>
              <td class="meta-value">${escapeHtml(formattedDate)}</td>
            </tr>
            <tr>
              <td class="meta-label">Sales :</td>
              <td class="meta-value">${escapeHtml(view.salesRepName)}</td>
            </tr>
            <tr>
              <td class="meta-label">Ref :</td>
              <td class="meta-value">${escapeHtml(view.docNumber)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <h1 class="doc-title">${escapeHtml(view.docType)}</h1>

    <table class="items-table">
      <thead>
        <tr>
          <th class="col-item">Item</th>
          <th class="col-desc">Description</th>
          <th class="col-qty">Quantity</th>
          <th class="col-price">Unit Price</th>
          <th class="col-amount">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${renderItemRows(view.items, view.siteAddress)}
        ${renderTotalsRows(view)}
      </tbody>
    </table>

    <section class="terms-section">
      <div class="terms-title">Terms &amp; Conditions:</div>
      <table class="terms-table">
        <tbody>
          <tr>
            <td class="terms-key">Validity</td>
            <td class="terms-colon">:</td>
            <td class="pre-line">${escapeHtml(view.validityTerms)}</td>
          </tr>
          <tr class="terms-delivery">
            <td class="terms-key">Delivery</td>
            <td class="terms-colon">:</td>
            <td class="pre-line">${escapeHtml(view.deliveryTerms)}</td>
          </tr>
          <tr>
            <td class="terms-key">Payment</td>
            <td class="terms-colon">:</td>
            <td class="pre-line">${escapeHtml(view.paymentTerms)}</td>
          </tr>
        </tbody>
      </table>
      <div class="currency-note">${escapeHtml(view.company.currencyNote)}</div>
    </section>

    <section class="signatures">
      <div class="signature-block">
        <div class="signature-heading">${escapeHtml(view.company.nameLegalEn)}</div>
        <div class="signature-space"></div>
        <div class="signature-rule">${escapeHtml(view.company.authorizedSignLabel)}</div>
      </div>

      <div class="signature-block">
        <div class="signature-heading">${escapeHtml(view.company.customerAcceptLabel)}</div>
        <div class="signature-space"></div>
        <div class="signature-rule">${escapeHtml(view.company.customerSignLabel)}</div>
      </div>
    </section>
  </div>
</body>
</html>`;
}
