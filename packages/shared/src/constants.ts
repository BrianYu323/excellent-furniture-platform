export const DOC_PREFIX_MAP = {
  QUOTATION: "SQ",
  INVOICE: "INV",
  RECEIPT: "REC",
} as const;

export type DocType = keyof typeof DOC_PREFIX_MAP;
export type DocPrefix = (typeof DOC_PREFIX_MAP)[DocType];

export const DOC_TYPE_VALUES = ["QUOTATION", "INVOICE", "RECEIPT"] as const;
export const DOC_STATUS_VALUES = [
  "DRAFT",
  "SENT",
  "ACCEPTED",
  "REJECTED",
  "CONVERTED",
  "PAID",
  "VOID",
] as const;
export const LINE_ITEM_TYPE_VALUES = ["PRODUCT", "SERVICE", "NOTE"] as const;
export const PRODUCT_STATUS_VALUES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;

export const DEFAULT_COMPANY_PROFILE = {
  code: "DEFAULT",
  nameEn: "EXCELLENT OFFICE FURNITURE LIMITED",
  nameLegalEn: "Excellent Office Furniture Limited",
  nameZh: "卓越",
  chopTextEn: "EXCELLENT OFFICE SUPPLIES",
  phone: "2545 0405",
  addressEn: "Room 229, Unit F, 2/F Mai Tak Ind. Bldg., 221 Wai Yip Street, Kwun Tong, Kowloon",
  currency: "HKD",
  currencyNote: "All prices are quoted in HK Dollars",
  defaultValidityTerms: "30 days subject to goods unsold and our final confirmation",
  defaultDeliveryTerms: "After Confirmed Your Order within 28 Days.",
  defaultPaymentTerms: "Cheque After Delivery.",
  authorizedSignLabel: "Authorized Signature",
  customerAcceptLabel: "Confirmed & Accepted By:",
  customerSignLabel: "Signature w/Chop & Date",
} as const;
