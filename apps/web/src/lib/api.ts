export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

export interface ProductDto {
  id: string;
  sku: string;
  slug: string;
  titleEn: string;
  titleZh: string | null;
  category: string;
  descriptionEn: string | null;
  descriptionZh: string | null;
  dimensionsText: string | null;
  heightMm: number | null;
  lengthMm: number | null;
  widthMm: number | null;
  materials: string[];
  colors: string[];
  unit: string;
  unitPriceCents: number;
  status: ProductStatus;
  isFeatured: boolean;
  sortOrder: number;
  imageKeys: string[];
  coverImageKey: string | null;
  imageUrls: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CaseLinkedProductDto {
  id: string;
  slug: string;
  titleEn: string;
  titleZh: string | null;
  category: string;
  unitPriceCents: number;
  imageUrls: string[];
}

export interface CaseDto {
  id: string;
  slug: string;
  titleEn: string;
  titleZh: string | null;
  clientName: string | null;
  location: string | null;
  locationRegion: string | null;
  locationDistrict: string | null;
  summaryEn: string | null;
  summaryZh: string | null;
  imageKeys: string[];
  coverImageKey: string | null;
  imageUrls: string[];
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
  tags: string[];
  products: CaseLinkedProductDto[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface GetProductsParams {
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface GetCasesParams {
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface SubmitInquiryPayload {
  companyName?: string;
  contactName: string;
  contactEmail?: string;
  contactPhone?: string;
  siteAddress?: string;
  message: string;
  challengeToken: string;
  challengeAnswer: string;
  website?: string;
}

export interface InquiryChallengeResponse {
  challengeToken: string;
  question: string;
  expiresAt: string;
}

export interface SubmitInquiryResponse {
  id: string;
  status: string;
  createdAt: string;
}

export class ApiRequestError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.name = "ApiRequestError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function getApiBaseUrl(): string {
  const raw =
    import.meta.env.PUBLIC_API_URL ||
    (typeof process !== "undefined"
      ? process.env?.PUBLIC_API_URL || process.env?.NEXT_PUBLIC_API_URL
      : undefined) ||
    "http://localhost:3001";
  return raw.replace(/\/+$/, "");
}

function buildQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

async function safeServerGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${getApiBaseUrl()}${path}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return fallback;
    }

    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function getProducts(
  params: GetProductsParams = {},
): Promise<PaginatedResponse<ProductDto>> {
  const pageSize = params.pageSize ?? 20;
  const fallback: PaginatedResponse<ProductDto> = {
    items: [],
    total: 0,
    page: 1,
    pageSize,
  };

  const qs = buildQueryString({
    category: params.category?.trim() || undefined,
    q: params.q?.trim() || undefined,
    page: params.page,
    pageSize: params.pageSize,
  });

  const data = await safeServerGet<PaginatedResponse<ProductDto>>(`/products${qs}`, fallback);
  if (!data || !Array.isArray(data.items)) {
    return fallback;
  }
  return data;
}

export async function getProductCategories(): Promise<string[]> {
  const data = await safeServerGet<string[]>("/products/categories", []);
  return Array.isArray(data) ? data : [];
}

export async function getProduct(idOrSlug: string): Promise<ProductDto | null> {
  if (!idOrSlug.trim()) {
    return null;
  }
  const encoded = encodeURIComponent(idOrSlug.trim());
  const data = await safeServerGet<ProductDto | null>(`/products/${encoded}`, null);
  if (!data || typeof data.id !== "string") {
    return null;
  }
  return data;
}

export async function getCases(
  params: GetCasesParams = {},
): Promise<PaginatedResponse<CaseDto>> {
  const pageSize = params.pageSize ?? 20;
  const fallback: PaginatedResponse<CaseDto> = {
    items: [],
    total: 0,
    page: 1,
    pageSize,
  };

  const qs = buildQueryString({
    q: params.q?.trim() || undefined,
    page: params.page,
    pageSize: params.pageSize,
  });

  const data = await safeServerGet<PaginatedResponse<CaseDto>>(`/cases${qs}`, fallback);
  if (!data || !Array.isArray(data.items)) {
    return fallback;
  }
  return data;
}

export async function getCase(slug: string): Promise<CaseDto | null> {
  if (!slug.trim()) {
    return null;
  }
  const encoded = encodeURIComponent(slug.trim());
  const data = await safeServerGet<CaseDto | null>(`/cases/${encoded}`, null);
  if (!data || typeof data.id !== "string") {
    return null;
  }
  return data;
}

function extractApiErrorMessage(body: unknown, fallbackMessage: string): string {
  if (!body || typeof body !== "object") {
    return fallbackMessage;
  }

  const record = body as Record<string, unknown>;
  if (typeof record.message === "string" && record.message.trim()) {
    return record.message;
  }
  if (Array.isArray(record.message)) {
    const messages = record.message.filter((item): item is string => typeof item === "string");
    if (messages.length > 0) {
      return messages.join("; ");
    }
  }
  if (typeof record.error === "string" && record.error.trim()) {
    return record.error;
  }
  return fallbackMessage;
}

export async function getInquiryChallenge(): Promise<InquiryChallengeResponse> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/inquiries/challenge`, {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });
  } catch (error) {
    throw new ApiRequestError(
      error instanceof Error
        ? `Unable to reach server: ${error.message}`
        : "Unable to load verification challenge.",
      0,
    );
  }

  if (!response.ok) {
    throw new ApiRequestError(
      `Failed to load verification challenge (HTTP ${response.status})`,
      response.status,
    );
  }

  return (await response.json()) as InquiryChallengeResponse;
}

export async function submitInquiry(
  payload: SubmitInquiryPayload,
): Promise<SubmitInquiryResponse> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/inquiries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new ApiRequestError(
      error instanceof Error
        ? `Unable to reach server: ${error.message}`
        : "Unable to reach server. Please try again or call us directly.",
      0,
    );
  }

  let parsedBody: unknown = null;
  try {
    parsedBody = await response.json();
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    const message = extractApiErrorMessage(
      parsedBody,
      `Request failed with status ${response.status}`,
    );
    throw new ApiRequestError(message, response.status, parsedBody);
  }

  return parsedBody as SubmitInquiryResponse;
}
