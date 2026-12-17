globalThis.process ??= {};
globalThis.process.env ??= {};
// src/lib/api.ts
var ApiRequestError = class extends Error {
	statusCode;
	details;
	constructor(message, statusCode, details) {
		super(message);
		this.name = "ApiRequestError";
		this.statusCode = statusCode;
		this.details = details;
	}
};
function getApiBaseUrl() {
	return ((typeof process !== "undefined" ? process.env?.PUBLIC_API_URL || process.env?.NEXT_PUBLIC_API_URL : void 0) || "http://localhost:3001").replace(/\/+$/, "");
}
function buildQueryString(params) {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) if (value !== void 0 && value !== "") search.set(key, String(value));
	const qs = search.toString();
	return qs ? `?${qs}` : "";
}
async function safeServerGet(path, fallback) {
	try {
		const res = await fetch(`${getApiBaseUrl()}${path}`, {
			method: "GET",
			cache: "no-store",
			headers: { Accept: "application/json" }
		});
		if (!res.ok) return fallback;
		return await res.json();
	} catch {
		return fallback;
	}
}
async function getProducts(params = {}) {
	const fallback = {
		items: [],
		total: 0,
		page: 1,
		pageSize: params.pageSize ?? 20
	};
	const data = await safeServerGet(`/products${buildQueryString({
		category: params.category?.trim() || void 0,
		q: params.q?.trim() || void 0,
		page: params.page,
		pageSize: params.pageSize
	})}`, fallback);
	if (!data || !Array.isArray(data.items)) return fallback;
	return data;
}
async function getProductCategories() {
	const data = await safeServerGet("/products/categories", []);
	return Array.isArray(data) ? data : [];
}
async function getProduct(idOrSlug) {
	if (!idOrSlug.trim()) return null;
	const data = await safeServerGet(`/products/${encodeURIComponent(idOrSlug.trim())}`, null);
	if (!data || typeof data.id !== "string") return null;
	return data;
}
async function getCases(params = {}) {
	const fallback = {
		items: [],
		total: 0,
		page: 1,
		pageSize: params.pageSize ?? 20
	};
	const data = await safeServerGet(`/cases${buildQueryString({
		q: params.q?.trim() || void 0,
		page: params.page,
		pageSize: params.pageSize
	})}`, fallback);
	if (!data || !Array.isArray(data.items)) return fallback;
	return data;
}
async function getCase(slug) {
	if (!slug.trim()) return null;
	const data = await safeServerGet(`/cases/${encodeURIComponent(slug.trim())}`, null);
	if (!data || typeof data.id !== "string") return null;
	return data;
}
function extractApiErrorMessage(body, fallbackMessage) {
	if (!body || typeof body !== "object") return fallbackMessage;
	const record = body;
	if (typeof record.message === "string" && record.message.trim()) return record.message;
	if (Array.isArray(record.message)) {
		const messages = record.message.filter((item) => typeof item === "string");
		if (messages.length > 0) return messages.join("; ");
	}
	if (typeof record.error === "string" && record.error.trim()) return record.error;
	return fallbackMessage;
}
async function getInquiryChallenge() {
	let response;
	try {
		response = await fetch(`${getApiBaseUrl()}/inquiries/challenge`, {
			method: "GET",
			cache: "no-store",
			headers: { Accept: "application/json" }
		});
	} catch (error) {
		throw new ApiRequestError(error instanceof Error ? `Unable to reach server: ${error.message}` : "Unable to load verification challenge.", 0);
	}
	if (!response.ok) throw new ApiRequestError(`Failed to load verification challenge (HTTP ${response.status})`, response.status);
	return await response.json();
}
async function submitInquiry(payload) {
	let response;
	try {
		response = await fetch(`${getApiBaseUrl()}/inquiries`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json"
			},
			body: JSON.stringify(payload)
		});
	} catch (error) {
		throw new ApiRequestError(error instanceof Error ? `Unable to reach server: ${error.message}` : "Unable to reach server. Please try again or call us directly.", 0);
	}
	let parsedBody = null;
	try {
		parsedBody = await response.json();
	} catch {
		parsedBody = null;
	}
	if (!response.ok) throw new ApiRequestError(extractApiErrorMessage(parsedBody, `Request failed with status ${response.status}`), response.status, parsedBody);
	return parsedBody;
}
export { getProductCategories as a, getProduct as i, getCases as n, getProducts as o, getInquiryChallenge as r, submitInquiry as s, getCase as t };
