import {
  DOC_STATUS_VALUES,
  LINE_ITEM_TYPE_VALUES,
  type AiProductDraftOutput,
  type AiRfqDraftOutput,
  type CreateDocumentInput,
  type DocType,
} from "@repo/shared";

export type DocStatus = (typeof DOC_STATUS_VALUES)[number];
export type LineItemType = (typeof LINE_ITEM_TYPE_VALUES)[number];
import {
  ApiRequestError,
  getApiBaseUrl,
  type CaseDto,
  type PaginatedResponse,
  type ProductDto,
  type ProductStatus,
} from "./api";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "STAFF";
  isActive?: boolean;
}

export interface LoginResponse {
  accessToken: string;
  user: AdminUser;
}

export type InquiryStatus = "NEW" | "REVIEWED" | "QUOTED" | "ARCHIVED";

export interface DocumentBriefDto {
  id: string;
  docNumber: string;
  docType: DocType;
  status: DocStatus;
  issueDate: string;
  totalCents: number;
  createdAt?: string;
}

export interface InquiryDto {
  id: string;
  status: InquiryStatus;
  companyName: string | null;
  contactName: string;
  contactEmail: string | null;
  contactPhone: string | null;
  siteAddress: string | null;
  message: string;
  attachmentKeys: string[];
  linkedDocId: string | null;
  linkedDoc: DocumentBriefDto | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentItemDto {
  id: string;
  documentId: string;
  productId: string | null;
  itemType: LineItemType;
  sortOrder: number;
  description: string;
  dimensionsText: string | null;
  quantity: number | null;
  unit: string | null;
  unitPriceCents: number | null;
  lineTotalCents: number | null;
  createdAt: string;
}

export interface DocumentListItemDto {
  id: string;
  docNumber: string;
  docType: DocType;
  status: DocStatus;
  parentDocId: string | null;
  issueDate: string;
  salesRepName: string;
  customerName: string;
  customerAddress: string;
  siteAddress: string | null;
  customerAttn: string | null;
  customerTel: string | null;
  customerEmail: string | null;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  validityTerms: string;
  deliveryTerms: string;
  paymentTerms: string;
  notes: string | null;
  pdfStorageKey: string | null;
  parentDoc: DocumentBriefDto | null;
  childDocs: DocumentBriefDto[];
  createdBy: { id: string; name: string; email: string; role: string } | null;
  _count?: { items: number };
  createdAt: string;
  updatedAt: string;
}

export interface DocumentDto extends DocumentListItemDto {
  companySnapshotJson: Record<string, unknown>;
  items: DocumentItemDto[];
}

export type AiJobType = "PRODUCT_DRAFT_FROM_MEDIA" | "RFQ_PARSE_TO_DOCUMENT";
export type AiJobStatus =
  | "QUEUED"
  | "PROCESSING"
  | "SUCCEEDED"
  | "FAILED"
  | "DEAD_LETTER";
export type AiJobDisplayStatus =
  | "QUEUED"
  | "PROCESSING"
  | "READY_FOR_REVIEW"
  | "FAILED";

export interface AiJobAcceptedDto {
  id: string;
  status: AiJobStatus;
  displayStatus: AiJobDisplayStatus;
}

export interface AiJobDetailDto {
  id: string;
  jobType: AiJobType;
  status: AiJobStatus;
  displayStatus: AiJobDisplayStatus;
  provider: string;
  model: string;
  attempts: number;
  maxAttempts: number;
  parsedJson: AiProductDraftOutput | AiRfqDraftOutput | null;
  errorMessage: string | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface AdminProductPayload {
  sku: string;
  slug?: string;
  titleEn: string;
  titleZh?: string | null;
  category: string;
  descriptionEn?: string | null;
  descriptionZh?: string | null;
  dimensionsText?: string | null;
  heightMm?: number | null;
  lengthMm?: number | null;
  widthMm?: number | null;
  coverImageKey?: string | null;
  materials?: string[];
  colors?: string[];
  unit?: string;
  unitPriceCents: number;
  status?: ProductStatus;
  isFeatured?: boolean;
  sortOrder?: number;
}

export interface AdminCasePayload {
  slug?: string;
  titleEn: string;
  titleZh?: string | null;
  clientName?: string | null;
  location?: string | null;
  locationRegion?: string | null;
  locationDistrict?: string | null;
  summaryEn?: string | null;
  summaryZh?: string | null;
  coverImageKey?: string | null;
  isPublished?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  productIds?: string[];
}

const TOKEN_STORAGE_KEY = "eof_admin_token";
const USER_STORAGE_KEY = "eof_admin_user";

export const AI_PRODUCT_DRAFT_STORAGE_KEY = "eof_ai_product_draft";
export const DOC_PREFILL_STORAGE_KEY = "eof_doc_prefill";

export interface DocumentPrefillPayload {
  salesRepName?: string;
  customerName?: string;
  customerAddress?: string;
  siteAddress?: string;
  customerAttn?: string;
  customerTel?: string;
  customerEmail?: string;
  notes?: string;
  inquiryId?: string;
  items?: Array<{
    itemType: LineItemType;
    description: string;
    dimensionsText?: string | null;
    quantity?: number | null;
    unit?: string | null;
    unitPriceCents?: number | null;
  }>;
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getAdminUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function setAdminSession(token: string, user: AdminUser): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
}

function extractMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;
  const rec = body as Record<string, unknown>;
  if (Array.isArray(rec.issues) && rec.issues.length > 0) {
    const first = rec.issues[0] as { path?: unknown[]; message?: string };
    const path = Array.isArray(first.path) && first.path.length > 0 ? `${first.path.join(".")}: ` : "";
    if (first.message) return `${path}${first.message}`;
  }
  if (typeof rec.message === "string" && rec.message.trim()) return rec.message;
  if (Array.isArray(rec.message)) {
    const joined = rec.message.filter((x): x is string => typeof x === "string").join("; ");
    if (joined) return joined;
  }
  if (typeof rec.error === "string" && rec.error.trim()) return rec.error;
  return fallback;
}

async function adminRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    isFormData?: boolean;
    requireAuth?: boolean;
  } = {},
): Promise<T> {
  const { method = "GET", body, isFormData = false, requireAuth = true } = options;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (requireAuth) {
    const token = getAdminToken();
    if (!token) {
      throw new ApiRequestError("Authentication required", 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let fetchBody: BodyInit | undefined;
  if (body !== undefined) {
    if (isFormData) {
      fetchBody = body as FormData;
    } else {
      headers["Content-Type"] = "application/json";
      fetchBody = JSON.stringify(body);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers,
      body: fetchBody,
    });
  } catch (err) {
    throw new ApiRequestError(
      err instanceof Error ? `Network error: ${err.message}` : "Unable to reach API server",
      0,
    );
  }

  if (response.status === 401 && requireAuth) {
    clearAdminSession();
  }

  let parsed: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    throw new ApiRequestError(
      extractMessage(parsed, `Request failed with HTTP ${response.status}`),
      response.status,
      parsed,
    );
  }

  return parsed as T;
}

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") {
      search.set(k, String(v));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

// Auth
export async function adminLogin(email: string, password: string): Promise<LoginResponse> {
  const res = await adminRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
    requireAuth: false,
  });
  setAdminSession(res.accessToken, res.user);
  return res;
}

export async function adminRegisterInitialAdmin(
  email: string,
  name: string,
  password: string,
): Promise<AdminUser> {
  return adminRequest<AdminUser>("/auth/register-admin", {
    method: "POST",
    body: { email, name, password },
    requireAuth: false,
  });
}

export async function adminGetMe(): Promise<AdminUser> {
  return adminRequest<AdminUser>("/auth/me");
}

export async function adminCreateUser(payload: {
  email: string;
  name: string;
  password: string;
  role: "ADMIN" | "STAFF";
}): Promise<AdminUser> {
  return adminRequest<AdminUser>("/auth/users", {
    method: "POST",
    body: payload,
  });
}

// Products
export async function adminListProducts(params: {
  status?: ProductStatus;
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResponse<ProductDto>> {
  const qs = buildQuery(params);
  return adminRequest<PaginatedResponse<ProductDto>>(`/admin/products${qs}`);
}

export async function adminCreateProduct(payload: AdminProductPayload): Promise<ProductDto> {
  return adminRequest<ProductDto>("/products", {
    method: "POST",
    body: payload,
  });
}

export async function adminUpdateProduct(
  id: string,
  payload: Partial<AdminProductPayload>,
): Promise<ProductDto> {
  return adminRequest<ProductDto>(`/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
}

export async function adminArchiveProduct(id: string): Promise<ProductDto> {
  return adminRequest<ProductDto>(`/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function adminUploadProductImages(
  id: string,
  files: File[],
): Promise<ProductDto> {
  const form = new FormData();
  for (const file of files) {
    form.append("files", file);
  }
  return adminRequest<ProductDto>(`/products/${encodeURIComponent(id)}/images`, {
    method: "POST",
    body: form,
    isFormData: true,
  });
}

export async function adminDeleteProductImage(
  id: string,
  key: string,
): Promise<ProductDto> {
  return adminRequest<ProductDto>(`/products/${encodeURIComponent(id)}/images`, {
    method: "DELETE",
    body: { key },
  });
}

export async function adminSetProductCoverImage(
  id: string,
  key: string,
): Promise<ProductDto> {
  return adminRequest<ProductDto>(`/products/${encodeURIComponent(id)}/cover-image`, {
    method: "PATCH",
    body: { key },
  });
}

export interface ProductCategoryDto {
  id: string;
  name: string;
  sortOrder: number;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export async function adminListProductCategories(): Promise<ProductCategoryDto[]> {
  return adminRequest<ProductCategoryDto[]>("/admin/products/categories");
}

export async function adminCreateProductCategory(name: string): Promise<ProductCategoryDto> {
  return adminRequest<ProductCategoryDto>("/admin/products/categories", {
    method: "POST",
    body: { name },
  });
}

export async function adminDeleteProductCategory(id: string): Promise<{ deleted: true; id: string }> {
  return adminRequest<{ deleted: true; id: string }>(
    `/admin/products/categories/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

// Cases
export async function adminListCases(params: {
  isPublished?: boolean;
  q?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResponse<CaseDto>> {
  const qs = buildQuery(params);
  return adminRequest<PaginatedResponse<CaseDto>>(`/admin/cases${qs}`);
}

export async function adminCreateCase(payload: AdminCasePayload): Promise<CaseDto> {
  return adminRequest<CaseDto>("/cases", {
    method: "POST",
    body: payload,
  });
}

export async function adminUpdateCase(
  id: string,
  payload: Partial<AdminCasePayload>,
): Promise<CaseDto> {
  return adminRequest<CaseDto>(`/cases/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
}

export async function adminDeleteCase(id: string): Promise<void> {
  await adminRequest<unknown>(`/cases/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function adminUploadCaseImages(id: string, files: File[]): Promise<CaseDto> {
  const form = new FormData();
  for (const file of files) {
    form.append("files", file);
  }
  return adminRequest<CaseDto>(`/cases/${encodeURIComponent(id)}/images`, {
    method: "POST",
    body: form,
    isFormData: true,
  });
}

export async function adminSetCaseCoverImage(id: string, key: string): Promise<CaseDto> {
  return adminRequest<CaseDto>(`/cases/${encodeURIComponent(id)}/cover-image`, {
    method: "PATCH",
    body: { key },
  });
}

export async function adminDeleteCaseImage(id: string, key: string): Promise<CaseDto> {
  return adminRequest<CaseDto>(`/cases/${encodeURIComponent(id)}/images`, {
    method: "DELETE",
    body: { key },
  });
}

// Inquiries
export async function adminListInquiries(params: {
  status?: InquiryStatus;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResponse<InquiryDto>> {
  const qs = buildQuery(params);
  return adminRequest<PaginatedResponse<InquiryDto>>(`/admin/inquiries${qs}`);
}

export async function adminGetInquiry(id: string): Promise<InquiryDto> {
  return adminRequest<InquiryDto>(`/admin/inquiries/${encodeURIComponent(id)}`);
}

export async function adminUpdateInquiry(
  id: string,
  payload: { status?: InquiryStatus; linkedDocId?: string | null },
): Promise<InquiryDto> {
  return adminRequest<InquiryDto>(`/admin/inquiries/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
}

// Documents
export async function adminListDocuments(params: {
  docType?: DocType;
  status?: DocStatus;
  q?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResponse<DocumentListItemDto>> {
  const qs = buildQuery(params);
  return adminRequest<PaginatedResponse<DocumentListItemDto>>(`/documents${qs}`);
}

export async function adminGetDocument(id: string): Promise<DocumentDto> {
  return adminRequest<DocumentDto>(`/documents/${encodeURIComponent(id)}`);
}

export async function adminCreateDocument(payload: CreateDocumentInput): Promise<DocumentDto> {
  return adminRequest<DocumentDto>("/documents", {
    method: "POST",
    body: payload,
  });
}

export async function adminUpdateDocument(
  id: string,
  payload: Partial<CreateDocumentInput>,
): Promise<DocumentDto> {
  return adminRequest<DocumentDto>(`/documents/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
}

export async function adminUpdateDocumentStatus(
  id: string,
  status: DocStatus,
): Promise<DocumentDto> {
  return adminRequest<DocumentDto>(`/documents/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export async function adminConvertDocument(id: string): Promise<DocumentDto> {
  return adminRequest<DocumentDto>(`/documents/${encodeURIComponent(id)}/convert`, {
    method: "POST",
  });
}

export async function adminReviseDocument(id: string): Promise<DocumentDto> {
  return adminRequest<DocumentDto>(`/documents/${encodeURIComponent(id)}/revise`, {
    method: "POST",
  });
}

export async function adminDownloadDocumentPdf(
  id: string,
  persist: boolean,
): Promise<{
  blob: Blob;
  filename: string;
  storageKey: string | null;
  storageUnavailable: boolean;
}> {
  const token = getAdminToken();
  if (!token) {
    throw new ApiRequestError("Authentication required", 401);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/documents/${encodeURIComponent(id)}/pdf`,
    {
      method: persist ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (response.status === 401) {
    clearAdminSession();
  }

  if (!response.ok) {
    let errText = `PDF generation failed (HTTP ${response.status})`;
    try {
      const json = (await response.json()) as unknown;
      errText = extractMessage(json, errText);
    } catch {
      // ignore non-json error
    }
    throw new ApiRequestError(errText, response.status);
  }

  const blob = await response.blob();
  const disposition = response.headers.get("content-disposition") ?? "";
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match?.[1] ?? `document-${id}.pdf`;
  const storageKey = response.headers.get("x-pdf-storage-key");
  const storageUnavailable = response.headers.get("x-pdf-storage") === "unavailable";

  return { blob, filename, storageKey, storageUnavailable };
}

// AI Jobs
export async function adminCreateProductDraftJob(
  files: File[],
  notes?: string,
): Promise<AiJobAcceptedDto> {
  const form = new FormData();
  for (const file of files) {
    form.append("files", file);
  }
  if (notes?.trim()) {
    form.append("notes", notes.trim());
  }

  return adminRequest<AiJobAcceptedDto>("/ai-jobs/product-draft", {
    method: "POST",
    body: form,
    isFormData: true,
  });
}

export async function adminCreateRfqParseJob(
  files: File[],
  text?: string,
): Promise<AiJobAcceptedDto> {
  const form = new FormData();
  for (const file of files) {
    form.append("files", file);
  }
  if (text?.trim()) {
    form.append("text", text.trim());
  }

  return adminRequest<AiJobAcceptedDto>("/ai-jobs/rfq-parse", {
    method: "POST",
    body: form,
    isFormData: true,
  });
}

export async function adminGetAiJob(id: string): Promise<AiJobDetailDto> {
  return adminRequest<AiJobDetailDto>(`/ai-jobs/${encodeURIComponent(id)}`);
}

// Automated Workflows
export interface WorkflowStatusDto {
  enabled: boolean;
  cron: string;
  timezone: string;
  emailProvider: "resend" | "smtp" | "console";
  recipientsConfigured: boolean;
  recipientsCount: number;
  currentUnreadCount: number;
  nextRunAt: string | null;
}

export interface WorkflowDigestRunResultDto {
  status: "SKIPPED_EMPTY" | "DRY_RUN" | "NO_RECIPIENTS" | "SENT" | "LOGGED_PREVIEW";
  unreadCount: number;
  sent: boolean;
  provider: "resend" | "smtp" | "console";
  recipients: string[];
  subject?: string;
  messageId?: string;
  message: string;
  previewText?: string;
}

export async function adminGetWorkflowStatus(): Promise<WorkflowStatusDto> {
  return adminRequest<WorkflowStatusDto>("/workflows/status");
}

export async function adminRunInquiryDigest(payload?: {
  dryRun?: boolean;
  to?: string;
}): Promise<WorkflowDigestRunResultDto> {
  return adminRequest<WorkflowDigestRunResultDto>("/workflows/inquiries-digest/run", {
    method: "POST",
    body: JSON.stringify(payload ?? {}),
  });
}
