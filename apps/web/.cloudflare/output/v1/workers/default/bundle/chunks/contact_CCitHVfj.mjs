globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll, r as __toESM } from "./rolldown-runtime_SJECZJSh.mjs";
import { _ as addAttribute, b as createAstro, f as renderTemplate, p as maybeRenderHead, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as BuildingComplex } from "./building-complex_qnwyy9KU.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { c as MapPin, d as createLucideIcon, i as t, l as Clock, n as $$PublicLayout, o as Printer, r as require_jsx_runtime, s as Phone, t as getServerLocale } from "./i18n-server_DObPSZ06.mjs";
import { t as Ruler } from "./ruler_wE01Xd9k.mjs";
import { d as DEFAULT_COMPANY_PROFILE, r as buildBreadcrumbJsonLd, t as COMPANY_FAX } from "./seo_2j-0LyUa.mjs";
import { t as require_react } from "./react_DW_IwCvM.mjs";
import { n as CircleCheck, t as ShieldCheck } from "./shield-check_Cq92FmA7.mjs";
import { r as getInquiryChallenge, s as submitInquiry } from "./api_CafInOpQ.mjs";
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/circle-exclamation-point.mjs
var __iconData$3 = {
	name: "circle-exclamation-point",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "8",
			y2: "12",
			key: "1pkeuh"
		}],
		["line", {
			x1: "12",
			x2: "12.01",
			y1: "16",
			y2: "16",
			key: "4dfq90"
		}]
	],
	aliases: ["alert-circle", "circle-alert"]
};
__iconData$3.node;
var CircleExclamationPoint = createLucideIcon(__iconData$3);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
var __iconData$2 = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
__iconData$2.node;
var LoaderCircle = createLucideIcon(__iconData$2);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var __iconData$1 = {
	name: "refresh-cw",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
			key: "v9h5vc"
		}],
		["path", {
			d: "M21 3v5h-5",
			key: "1q7to0"
		}],
		["path", {
			d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
			key: "3uifl3"
		}],
		["path", {
			d: "M8 16H3v5",
			key: "1cv678"
		}]
	]
};
__iconData$1.node;
var RefreshCw = createLucideIcon(__iconData$1);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/send.mjs
var __iconData = {
	name: "send",
	size: 24,
	node: [["path", {
		d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z",
		key: "16rpl6"
	}], ["path", {
		d: "M20.7 3.3 9.34 14.66",
		key: "zlf921"
	}]]
};
__iconData.node;
var Send = createLucideIcon(__iconData);
// src/components/public/ContactForm.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function ContactForm({ initialMessage = "", locale = "zh" }) {
	const [form, setForm] = (0, import_react.useState)({
		companyName: "",
		contactName: "",
		contactEmail: "",
		contactPhone: "",
		siteAddress: "",
		message: initialMessage,
		challengeAnswer: "",
		website: ""
	});
	const [challenge, setChallenge] = (0, import_react.useState)(null);
	const [loadingChallenge, setLoadingChallenge] = (0, import_react.useState)(true);
	const [challengeError, setChallengeError] = (0, import_react.useState)(null);
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [submitted, setSubmitted] = (0, import_react.useState)(null);
	const loadChallenge = (0, import_react.useCallback)(async () => {
		setLoadingChallenge(true);
		setChallengeError(null);
		try {
			const next = await getInquiryChallenge();
			setChallenge(next);
			setForm((prev) => ({
				...prev,
				challengeAnswer: ""
			}));
		} catch (err) {
			setChallenge(null);
			setChallengeError(err instanceof Error ? err.message : t(locale, "未能載入驗證題目，請按重新載入。", "Unable to load verification challenge. Please refresh."));
		} finally {
			setLoadingChallenge(false);
		}
	}, [locale]);
	(0, import_react.useEffect)(() => {
		loadChallenge();
	}, [loadChallenge]);
	function updateField(field, value) {
		setForm((prev) => ({
			...prev,
			[field]: value
		}));
		if (errorMessage) setErrorMessage(null);
	}
	function validateForm() {
		const contactName = form.contactName.trim();
		const contactEmail = form.contactEmail.trim();
		const contactPhone = form.contactPhone.trim();
		const message = form.message.trim();
		const challengeAnswer = form.challengeAnswer.trim();
		if (!contactName) return t(locale, "請填寫聯絡人姓名。", "Please enter your contact name.");
		if (!contactEmail && !contactPhone) return t(locale, "請填寫電郵或聯絡電話（最少一項）。", "Please provide either an email address or a phone number.");
		if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) return t(locale, "電郵格式不正確。", "Please enter a valid email address.");
		if (!message) return t(locale, "請填寫查詢內容或報價需求。", "Please describe your office furniture or project inquiry.");
		if (message.length > 5e3) return t(locale, "查詢內容不能超過 5,000 字元。", "Message must be 5,000 characters or fewer.");
		if (!challenge?.challengeToken) return t(locale, "請先重新載入人類驗證題目。", "Please refresh and complete the human verification question.");
		if (!challengeAnswer) return t(locale, "請回答人類驗證數學題。", "Please answer the human verification question.");
		return null;
	}
	async function handleSubmit(event) {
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
				companyName: form.companyName.trim() || void 0,
				contactName: form.contactName.trim(),
				contactEmail: form.contactEmail.trim() || void 0,
				contactPhone: form.contactPhone.trim() || void 0,
				siteAddress: form.siteAddress.trim() || void 0,
				message: form.message.trim(),
				challengeToken: challenge.challengeToken,
				challengeAnswer: form.challengeAnswer.trim(),
				website: form.website
			});
			setSubmitted(result);
		} catch (err) {
			setErrorMessage(err instanceof Error ? err.message : t(locale, "提交查詢失敗，請稍後再試或致電 2545 0405。", "Failed to submit inquiry. Please try again or call 2545 0405."));
			loadChallenge();
		} finally {
			setIsSubmitting(false);
		}
	}
	if (submitted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-lg border border-orange-500/40 bg-orange-950/30 p-6 sm:p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-6 w-6 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-lg font-semibold text-white",
					children: t(locale, "已收到您的報價查詢", "Inquiry Received")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-sm leading-relaxed text-neutral-300",
					children: t(locale, "多謝聯絡卓越辦公家俬有限公司。我們的營業顧問將盡快回覆並跟進您的需求。", "Thank you for contacting Excellent Office Furniture Limited. Our team will review your requirements and respond shortly.")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 rounded-md border border-neutral-800 bg-neutral-950 px-4 py-3 text-xs text-neutral-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-neutral-400",
						children: t(locale, "參考編號：", "Reference ID: ")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono font-semibold text-white",
						children: submitted.id
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-neutral-400",
							children: t(locale, "狀態：", "Status: ")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-orange-400",
							children: submitted.status
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSubmitted(null);
							setForm({
								companyName: "",
								contactName: "",
								contactEmail: "",
								contactPhone: "",
								siteAddress: "",
								message: "",
								challengeAnswer: "",
								website: ""
							});
							loadChallenge();
						},
						className: "rounded-md border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-800",
						children: t(locale, "提交另一項查詢", "Submit Another Inquiry")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/products",
						className: "rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400",
						children: t(locale, "瀏覽產品目錄", "Browse Products")
					})]
				})
			] })]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-hidden": "true",
				className: "hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "website",
					children: "Website"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "website",
					name: "website",
					type: "text",
					tabIndex: -1,
					autoComplete: "off",
					value: form.website,
					onChange: (e) => updateField("website", e.target.value)
				})]
			}),
			errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2.5 rounded-md border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleExclamationPoint, { className: "mt-0.5 h-4 w-4 shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: "contactName",
					className: "block text-sm font-medium text-neutral-200",
					children: [
						t(locale, "聯絡人姓名", "Contact Name"),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-orange-400",
							children: "*"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "contactName",
					name: "contactName",
					type: "text",
					required: true,
					value: form.contactName,
					onChange: (e) => updateField("contactName", e.target.value),
					placeholder: t(locale, "例如：陳先生", "e.g. Mr. Chan"),
					className: "mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "companyName",
					className: "block text-sm font-medium text-neutral-200",
					children: t(locale, "公司名稱", "Company Name")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "companyName",
					name: "companyName",
					type: "text",
					value: form.companyName,
					onChange: (e) => updateField("companyName", e.target.value),
					placeholder: t(locale, "例如：ABC 有限公司", "e.g. ABC Holdings Limited"),
					className: "mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "contactEmail",
					className: "block text-sm font-medium text-neutral-200",
					children: t(locale, "電郵地址", "Email")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "contactEmail",
					name: "contactEmail",
					type: "email",
					value: form.contactEmail,
					onChange: (e) => updateField("contactEmail", e.target.value),
					placeholder: "name@company.com.hk",
					className: "mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "contactPhone",
					className: "block text-sm font-medium text-neutral-200",
					children: t(locale, "聯絡電話", "Phone")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "contactPhone",
					name: "contactPhone",
					type: "tel",
					value: form.contactPhone,
					onChange: (e) => updateField("contactPhone", e.target.value),
					placeholder: "e.g. 2545 0405 / 9xxx xxxx",
					className: "mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-neutral-400",
				children: t(locale, "* 請填寫電郵或電話最少一項，以便我們回覆報價。", "* At least one of Email or Phone is required.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "siteAddress",
				className: "block text-sm font-medium text-neutral-200",
				children: t(locale, "送貨或工程地址", "Delivery or Site Address")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "siteAddress",
				name: "siteAddress",
				type: "text",
				value: form.siteAddress,
				onChange: (e) => updateField("siteAddress", e.target.value),
				placeholder: t(locale, "例如：九龍觀塘偉業街 / 中環 / 鰂魚涌", "e.g. Unit 1203, Kwun Tong / Central / Quarry Bay"),
				className: "mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				htmlFor: "message",
				className: "block text-sm font-medium text-neutral-200",
				children: [
					t(locale, "查詢內容及數量需求", "Project Details & Quantity"),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-orange-400",
						children: "*"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				id: "message",
				name: "message",
				rows: 5,
				required: true,
				maxLength: 5e3,
				value: form.message,
				onChange: (e) => updateField("message", e.target.value),
				placeholder: t(locale, "請簡述所需辦公家俬型號、尺寸、數量或上門度尺安排...", "Please share product models, approximate dimensions, quantities, or site measurement requests..."),
				className: "mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-orange-500/30 bg-neutral-950 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: "challengeAnswer",
						className: "inline-flex items-center gap-2 text-xs font-semibold text-orange-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [t(locale, "人類驗證（防止機械人提交）", "Human Verification"), " *"] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: loadingChallenge,
						onClick: () => void loadChallenge(),
						className: "inline-flex items-center gap-1 rounded border border-neutral-800 bg-neutral-900 px-2.5 py-1 text-[11px] text-neutral-300 transition-colors hover:border-orange-500/50 hover:text-orange-400 disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3 w-3 ${loadingChallenge ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "換一題", "New Question") })]
					})]
				}), challengeError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-red-400",
					children: challengeError
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-md border border-neutral-800 bg-neutral-900 px-3.5 py-2 font-mono text-sm font-semibold text-white",
						children: loadingChallenge ? t(locale, "載入驗證題...", "Loading...") : challenge?.question ?? "—"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "challengeAnswer",
						name: "challengeAnswer",
						type: "text",
						inputMode: "numeric",
						required: true,
						disabled: loadingChallenge || !challenge,
						value: form.challengeAnswer,
						onChange: (e) => updateField("challengeAnswer", e.target.value),
						placeholder: t(locale, "輸入答案", "Answer"),
						className: "w-32 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none disabled:opacity-50"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-neutral-400",
					children: t(locale, "所有報價均以港幣（HKD）結算並清楚列明產品規格。", "All quotations are issued in HKD with clear specification snapshots.")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: isSubmitting || loadingChallenge || !challenge,
					className: "inline-flex items-center justify-center gap-2 rounded-md bg-orange-500 px-6 py-3 text-sm font-semibold text-neutral-950 shadow-xs transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60",
					children: isSubmitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "提交中...", "Submitting...") })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "遞交報價查詢", "Send Inquiry") })] })
				})]
			})
		]
	});
}
// src/pages/contact.astro
var contact_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Contact,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://astro.build");
var $$Contact = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Contact;
	const locale = getServerLocale(Astro.cookies);
	function buildInitialMessage(params) {
		if (params.product) {
			const skuPart = params.sku ? ` (SKU: ${params.sku})` : "";
			return `查詢產品報價 / Product Quotation Request: ${params.product}${skuPart}\n數量 / Quantity: \n送貨及安裝要求 / Notes: `;
		}
		if (params.project) return `查詢類似項目方案 / Project Reference Inquiry: ${params.project}\n預算或預計工作位數量 / Headcount & Scope: `;
		return "";
	}
	const initialMessage = buildInitialMessage({
		product: Astro.url.searchParams.get("product")?.trim() || void 0,
		sku: Astro.url.searchParams.get("sku")?.trim() || void 0,
		project: Astro.url.searchParams.get("project")?.trim() || void 0
	});
	const jsonLd = buildBreadcrumbJsonLd([{
		name: "Home",
		path: "/"
	}, {
		name: "Contact",
		path: "/contact"
	}]);
	return renderTemplate`${renderComponent($$result, "PublicLayout", $$PublicLayout, {
		"locale": locale,
		"title": "聯絡我們及索取報價 / Contact & Request a Quote",
		"description": "Contact Excellent Office Furniture Limited in Kwun Tong, Kowloon (Tel: 2545 0405, Fax: 2545 5575) for B2B office furniture quotations and site measurement.",
		"canonicalPath": "/contact",
		"ogTitle": "聯絡我們及索取報價 / Contact Excellent Office Furniture Limited",
		"ogDescription": "Kwun Tong showroom & B2B quotation desk (Tel: 2545 0405, Fax: 2545 5575). Request site measurement or an official HKD quotation.",
		"jsonLd": jsonLd
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><div class="border-b border-neutral-800 pb-8"><p class="text-xs font-semibold tracking-wider text-orange-400 uppercase">${t(locale, "聯絡我們及索取報價", "Contact & Quotation")}</p><h1 class="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">${t(locale, "索取商業辦公家俬報價", "Request a B2B Office Furniture Quote")}</h1><p class="mt-2 max-w-2xl text-sm text-neutral-400">${t(locale, "歡迎透過以下表格遞交報價查詢，或致電及傳真至我們觀塘陳列室及辦事處。我們提供商業報價單（SQ）、上門度尺及寫字樓工程配套諮詢。", "Submit your quotation request below or contact our Kwun Tong showroom by phone or fax. We provide official HKD SQ quotations, site measurement, and turnkey workspace planning.")}</p></div><div class="mt-10 grid gap-10 lg:grid-cols-12"><!-- Office Info Sidebar --><aside class="space-y-6 lg:col-span-5"><div class="rounded-xl border border-neutral-800 bg-neutral-900 p-6 shadow-2xs sm:p-7"><div class="flex items-center gap-3 border-b border-neutral-800 pb-4"><div class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-orange-500/40 bg-white p-0.5"><img src="/images/logo.jpg" alt="Excellent Office Furniture Limited Logo" class="h-full w-full object-contain"></div><div><h2 class="text-base font-semibold text-white">${t(locale, "卓越辦公家俬有限公司", DEFAULT_COMPANY_PROFILE.nameLegalEn)}</h2><p class="text-xs text-neutral-400">${t(locale, DEFAULT_COMPANY_PROFILE.nameLegalEn, "卓越辦公家俬有限公司")}</p></div></div><dl class="mt-5 space-y-5 text-sm"><div class="flex items-start gap-3">${renderComponent($$result, "MapPin", MapPin, { "className": "mt-0.5 h-5 w-5 shrink-0 text-orange-400" })}<div><dt class="font-medium text-white">${t(locale, "辦事處及陳列室地址", "Office & Showroom")}</dt><dd class="mt-1 leading-relaxed text-neutral-300">${t(locale, "九龍觀塘偉業街221號美德工業大廈2樓F座229室", DEFAULT_COMPANY_PROFILE.addressEn)}</dd><dd class="mt-1 text-xs text-neutral-400">${t(locale, DEFAULT_COMPANY_PROFILE.addressEn, "九龍觀塘偉業街221號美德工業大廈2樓F座229室")}</dd></div></div><div class="flex items-start gap-3">${renderComponent($$result, "Phone", Phone, { "className": "mt-0.5 h-5 w-5 shrink-0 text-orange-400" })}<div><dt class="font-medium text-white">${t(locale, "電話", "Telephone")}</dt><dd class="mt-1"><a${addAttribute(`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`, "href")} class="text-base font-semibold text-orange-400 hover:underline">${DEFAULT_COMPANY_PROFILE.phone}</a></dd></div></div><div class="flex items-start gap-3">${renderComponent($$result, "Printer", Printer, { "className": "mt-0.5 h-5 w-5 shrink-0 text-orange-400" })}<div><dt class="font-medium text-white">${t(locale, "傳真", "Fax")}</dt><dd class="mt-1 text-base font-semibold text-neutral-200">${COMPANY_FAX}</dd></div></div><div class="flex items-start gap-3">${renderComponent($$result, "Clock", Clock, { "className": "mt-0.5 h-5 w-5 shrink-0 text-orange-400" })}<div><dt class="font-medium text-white">${t(locale, "辦公時間", "Business Hours")}</dt><dd class="mt-1 text-neutral-300">${t(locale, "星期一至五：09:00 – 18:00", "Monday – Friday: 09:00 – 18:00")}<br>${t(locale, "星期六：09:00 – 13:00 (敬請預約)", "Saturday: 09:00 – 13:00 (By Appointment)")}<br>${t(locale, "星期日及公眾假期：休息", "Sunday & Public Holidays: Closed")}</dd></div></div></dl></div><div class="rounded-xl border border-orange-500/30 bg-gradient-to-br from-neutral-900 to-orange-950/30 p-6 text-neutral-200"><div class="flex items-center gap-2 text-orange-400">${renderComponent($$result, "Ruler", Ruler, { "className": "h-4 w-4" })}<span class="text-xs font-semibold tracking-wider uppercase">${t(locale, "免費現場度尺", "Free Site Measurement")}</span></div><p class="mt-2.5 text-sm leading-relaxed text-neutral-300">${t(locale, "需要配合平面圖規劃屏風或工作檯位？提交查詢時可附上工程地址，我們會安排專員上門度尺並準備正式港幣報價單。", "Planning partitions or workstations around a floor plan? Include your site address below and our team will arrange on-site measurement and an itemized HKD quotation.")}</p><div class="mt-4 flex items-center gap-2 text-xs text-neutral-400">${renderComponent($$result, "Building2", BuildingComplex, { "className": "h-4 w-4 text-orange-400" })}<span>${t(locale, "交貨及安裝期按項目需求於正式報價單確認", "Delivery & installation schedule confirmed on official quotation")}</span></div></div></aside><!-- Inquiry Form (Interactive React Island) --><section class="lg:col-span-7"><div class="rounded-xl border border-neutral-800 bg-neutral-900 p-6 shadow-2xs sm:p-8"><h2 class="text-xl font-semibold text-white">${t(locale, "網上報價及查詢表格", "Online Inquiry Form")}</h2><p class="mt-1 text-xs text-neutral-400">${t(locale, "請填寫您的聯絡資料及需求，我們的團隊會盡快與您聯繫。", "Fill in your contact details and requirements below and our sales team will respond promptly.")}</p><div class="mt-6">${renderComponent($$result, "ContactForm", ContactForm, {
		"client:load": true,
		"initialMessage": initialMessage,
		"locale": locale,
		"client:component-hydration": "load",
		"client:component-path": "@/components/public/ContactForm",
		"client:component-export": "ContactForm"
	})}</div></div></section></div></div>` })}`;
}, "/src/pages/contact.astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/contact.astro";
var $$url = "/contact";
// \0virtual:astro:page:src/pages/contact@_@astro
var page = () => contact_exports;
export { page };
