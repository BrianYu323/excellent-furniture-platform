globalThis.process ??= {};
globalThis.process.env ??= {};
import { n as __exportAll, r as __toESM } from "./rolldown-runtime_SJECZJSh.mjs";
import { _ as addAttribute, b as createAstro, f as renderTemplate, i as Fragment, p as maybeRenderHead, r as renderComponent } from "./compiler_t9ZjuHk0.mjs";
import { t as ArrowLeft } from "./arrow-left_nNZoRoqq.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { a as X, d as createLucideIcon, i as t, n as $$PublicLayout, r as require_jsx_runtime, s as Phone, t as getServerLocale, u as ArrowRight } from "./i18n-server_DObPSZ06.mjs";
import { d as DEFAULT_COMPANY_PROFILE, f as formatHkdFromCents, r as buildBreadcrumbJsonLd, s as buildProductJsonLd } from "./seo_2j-0LyUa.mjs";
import { i as getProduct } from "./api_CafInOpQ.mjs";
import { t as require_react } from "./react_DW_IwCvM.mjs";
import { n as ChevronLeft, t as ChevronRight } from "./chevron-right_DzYjbRIN.mjs";
import { t as ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder_Bv_WPPns.mjs";
import { t as CategoryIcon } from "./CategoryIcon_D361osP_.mjs";
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs
var __iconData$4 = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
__iconData$4.node;
var Check = createLucideIcon(__iconData$4);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/maximize-2.mjs
var __iconData$3 = {
	name: "maximize-2",
	size: 24,
	node: [
		["path", {
			d: "M15 3h6v6",
			key: "1q9fwt"
		}],
		["path", {
			d: "m21 3-7 7",
			key: "1l2asr"
		}],
		["path", {
			d: "m3 21 7-7",
			key: "tjx5ai"
		}],
		["path", {
			d: "M9 21H3v-6",
			key: "wtvkvv"
		}]
	]
};
__iconData$3.node;
var Maximize2 = createLucideIcon(__iconData$3);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
var __iconData$2 = {
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
};
__iconData$2.node;
var RotateCcw = createLucideIcon(__iconData$2);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/zoom-in.mjs
var __iconData$1 = {
	name: "zoom-in",
	size: 24,
	node: [
		["circle", {
			cx: "11",
			cy: "11",
			r: "8",
			key: "4ej97u"
		}],
		["line", {
			x1: "21",
			x2: "16.65",
			y1: "21",
			y2: "16.65",
			key: "13gj7c"
		}],
		["line", {
			x1: "11",
			x2: "11",
			y1: "8",
			y2: "14",
			key: "1vmskp"
		}],
		["line", {
			x1: "8",
			x2: "14",
			y1: "11",
			y2: "11",
			key: "durymu"
		}]
	]
};
__iconData$1.node;
var ZoomIn = createLucideIcon(__iconData$1);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/zoom-out.mjs
var __iconData = {
	name: "zoom-out",
	size: 24,
	node: [
		["circle", {
			cx: "11",
			cy: "11",
			r: "8",
			key: "4ej97u"
		}],
		["line", {
			x1: "21",
			x2: "16.65",
			y1: "21",
			y2: "16.65",
			key: "13gj7c"
		}],
		["line", {
			x1: "8",
			x2: "14",
			y1: "11",
			y2: "11",
			key: "durymu"
		}]
	]
};
__iconData.node;
var ZoomOut = createLucideIcon(__iconData);
// src/components/public/ProductGallery.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MIN_ZOOM = 1;
var MAX_ZOOM = 3;
var ZOOM_STEP = .5;
var WHEEL_ZOOM_STEP = .25;
function ProductGallery({ imageUrls, title }) {
	const [selectedIndex, setSelectedIndex] = (0, import_react.useState)(0);
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [pan, setPan] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const [lightboxOpen, setLightboxOpen] = (0, import_react.useState)(false);
	const dragStartRef = (0, import_react.useRef)(null);
	const movedRef = (0, import_react.useRef)(false);
	const mainFrameRef = (0, import_react.useRef)(null);
	const lightboxFrameRef = (0, import_react.useRef)(null);
	const activeUrl = imageUrls[selectedIndex] ?? imageUrls[0] ?? null;
	const resetView = (0, import_react.useCallback)(() => {
		setZoom(1);
		setPan({
			x: 0,
			y: 0
		});
	}, []);
	const selectImage = (0, import_react.useCallback)((index) => {
		setSelectedIndex(index);
		resetView();
	}, [resetView]);
	const handleZoomIn = (0, import_react.useCallback)(() => {
		setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(1))));
	}, []);
	const handleZoomOut = (0, import_react.useCallback)(() => {
		setZoom((prev) => {
			const next = Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(1)));
			if (next === 1) setPan({
				x: 0,
				y: 0
			});
			return next;
		});
	}, []);
	const handleWheelZoom = (0, import_react.useCallback)((e) => {
		e.preventDefault();
		if (e.deltaY === 0) return;
		setZoom((prev) => {
			const delta = e.deltaY < 0 ? WHEEL_ZOOM_STEP : -.25;
			const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((prev + delta).toFixed(2))));
			if (next === 1) setPan({
				x: 0,
				y: 0
			});
			return next;
		});
	}, []);
	(0, import_react.useEffect)(() => {
		const el = mainFrameRef.current;
		if (!el || !activeUrl || lightboxOpen) return;
		el.addEventListener("wheel", handleWheelZoom, { passive: false });
		return () => el.removeEventListener("wheel", handleWheelZoom);
	}, [
		activeUrl,
		lightboxOpen,
		handleWheelZoom
	]);
	(0, import_react.useEffect)(() => {
		const el = lightboxFrameRef.current;
		if (!el || !lightboxOpen || !activeUrl) return;
		el.addEventListener("wheel", handleWheelZoom, { passive: false });
		return () => el.removeEventListener("wheel", handleWheelZoom);
	}, [
		lightboxOpen,
		activeUrl,
		handleWheelZoom
	]);
	(0, import_react.useEffect)(() => {
		if (!lightboxOpen) return;
		const onKeyDown = (e) => {
			if (e.key === "Escape") {
				setLightboxOpen(false);
				resetView();
			} else if (e.key === "ArrowLeft" && imageUrls.length > 1) selectImage((selectedIndex - 1 + imageUrls.length) % imageUrls.length);
			else if (e.key === "ArrowRight" && imageUrls.length > 1) selectImage((selectedIndex + 1) % imageUrls.length);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		lightboxOpen,
		imageUrls.length,
		selectedIndex,
		resetView,
		selectImage
	]);
	function onPointerDown(e) {
		if (!activeUrl) return;
		movedRef.current = false;
		if (zoom <= 1) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		setIsDragging(true);
		dragStartRef.current = {
			x: e.clientX,
			y: e.clientY,
			panX: pan.x,
			panY: pan.y
		};
	}
	function onPointerMove(e) {
		if (!dragStartRef.current || zoom <= 1) return;
		const dx = e.clientX - dragStartRef.current.x;
		const dy = e.clientY - dragStartRef.current.y;
		if (Math.abs(dx) > 4 || Math.abs(dy) > 4) movedRef.current = true;
		setPan({
			x: dragStartRef.current.panX + dx,
			y: dragStartRef.current.panY + dy
		});
	}
	function onPointerUp(e) {
		if (dragStartRef.current) try {
			e.currentTarget.releasePointerCapture(e.pointerId);
		} catch {}
		dragStartRef.current = null;
		setIsDragging(false);
		if (!movedRef.current && activeUrl) {
			if (zoom === 1) setZoom(2);
			else resetView();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 select-none",
				children: activeUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: mainFrameRef,
					onPointerDown,
					onPointerMove,
					onPointerUp,
					onPointerCancel: onPointerUp,
					className: `flex h-full w-full items-center justify-center p-2 touch-none ${zoom > 1 ? isDragging ? "cursor-grabbing" : "cursor-grab" : "cursor-zoom-in"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: activeUrl,
						alt: title,
						draggable: false,
						style: { transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})` },
						className: `max-h-full max-w-full object-contain ${isDragging ? "" : "transition-transform duration-200 ease-out"}`
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-md border border-neutral-700/80 bg-black/80 p-1 text-neutral-200 shadow-md backdrop-blur-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleZoomOut,
							disabled: zoom <= MIN_ZOOM,
							"aria-label": "Zoom out",
							title: "縮小 / Zoom out",
							className: "rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400 disabled:opacity-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-[44px] text-center font-mono text-[11px] font-semibold text-neutral-200",
							children: [Math.round(zoom * 100), "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleZoomIn,
							disabled: zoom >= MAX_ZOOM,
							"aria-label": "Zoom in",
							title: "放大 / Zoom in",
							className: "rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400 disabled:opacity-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "h-4 w-4" })
						}),
						zoom > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: resetView,
							"aria-label": "Reset zoom",
							title: "重設 / Reset",
							className: "rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-0.5 h-4 w-px bg-neutral-700" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setLightboxOpen(true),
							"aria-label": "Fullscreen preview",
							title: "全螢幕檢視 / Fullscreen",
							className: "rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "h-4 w-4" })
						})
					]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArchitecturalPlaceholder, {
					variant: "product",
					label: "產品圖片待補充 / Image Coming Soon"
				})
			}),
			imageUrls.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-4 gap-2.5 sm:grid-cols-5",
				children: imageUrls.map((url, idx) => {
					const isSelected = idx === selectedIndex;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => selectImage(idx),
						"aria-label": `View image ${idx + 1} of ${title}`,
						className: `relative aspect-[4/3] overflow-hidden rounded-md border bg-neutral-900 p-1 transition-all ${isSelected ? "border-orange-500 ring-2 ring-orange-500/30" : "border-neutral-800 opacity-70 hover:opacity-100"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: `${title} view ${idx + 1}`,
							className: "h-full w-full object-contain"
						})
					}, `${url}-${idx}`);
				})
			}),
			lightboxOpen && activeUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": title,
				className: "fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-neutral-800 px-4 py-3 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-sm font-medium text-neutral-200",
						children: title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleZoomOut,
								disabled: zoom <= MIN_ZOOM,
								"aria-label": "Zoom out",
								className: "rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:text-orange-400 disabled:opacity-40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "h-4 w-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-[48px] text-center font-mono text-xs font-semibold text-neutral-200",
								children: [Math.round(zoom * 100), "%"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleZoomIn,
								disabled: zoom >= MAX_ZOOM,
								"aria-label": "Zoom in",
								className: "rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:text-orange-400 disabled:opacity-40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "h-4 w-4" })
							}),
							zoom > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: resetView,
								"aria-label": "Reset zoom",
								className: "rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:text-orange-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setLightboxOpen(false);
									resetView();
								},
								"aria-label": "Close fullscreen preview",
								className: "ml-2 rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:border-orange-500/50 hover:text-orange-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex-1 overflow-hidden select-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: lightboxFrameRef,
						onPointerDown,
						onPointerMove,
						onPointerUp,
						onPointerCancel: onPointerUp,
						className: `flex h-full w-full items-center justify-center p-4 touch-none sm:p-8 ${zoom > 1 ? isDragging ? "cursor-grabbing" : "cursor-grab" : "cursor-zoom-in"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: activeUrl,
							alt: title,
							draggable: false,
							style: { transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})` },
							className: `max-h-full max-w-full object-contain ${isDragging ? "" : "transition-transform duration-200 ease-out"}`
						})
					}), imageUrls.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => selectImage((selectedIndex - 1 + imageUrls.length) % imageUrls.length),
						"aria-label": "Previous image",
						className: "absolute top-1/2 left-4 -translate-y-1/2 rounded-full border border-neutral-700 bg-black/80 p-2.5 text-white hover:border-orange-500 hover:text-orange-400",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-5 w-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => selectImage((selectedIndex + 1) % imageUrls.length),
						"aria-label": "Next image",
						className: "absolute top-1/2 right-4 -translate-y-1/2 rounded-full border border-neutral-700 bg-black/80 p-2.5 text-white hover:border-orange-500 hover:text-orange-400",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5" })
					})] })]
				})]
			})
		]
	});
}
// src/pages/products/[id].astro
var _id__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Id,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://astro.build");
var $$Id = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Id;
	const locale = getServerLocale(Astro.cookies);
	const id = Astro.params.id ?? "";
	const product = await getProduct(id);
	if (!product) return Astro.rewrite("/404");
	const primaryTitle = locale === "zh" ? product.titleZh || product.titleEn : product.titleEn;
	const secondaryTitle = locale === "zh" ? product.titleZh ? product.titleEn : null : product.titleZh;
	const quoteHref = `/contact?product=${encodeURIComponent(product.titleEn)}&sku=${encodeURIComponent(product.sku)}`;
	const metaTitle = product.titleZh ? `${product.titleEn} (${product.titleZh})` : product.titleEn;
	const priceText = `${formatHkdFromCents(product.unitPriceCents)} / ${product.unit}`;
	const dimsText = product.dimensionsText ? ` | ${product.dimensionsText}` : "";
	const metaDescription = `${[product.descriptionEn, product.descriptionZh].filter((part) => Boolean(part?.trim()))[0] ?? product.titleEn} | SKU: ${product.sku}${dimsText} | ${priceText} (${DEFAULT_COMPANY_PROFILE.currencyNote}).`;
	const canonicalPath = `/products/${encodeURIComponent(product.slug || product.id)}`;
	const jsonLd = [buildProductJsonLd(product), buildBreadcrumbJsonLd([
		{
			name: "Home",
			path: "/"
		},
		{
			name: "Products",
			path: "/products"
		},
		{
			name: product.category,
			path: `/products?category=${encodeURIComponent(product.category)}`
		},
		{
			name: product.titleEn,
			path: canonicalPath
		}
	])];
	return renderTemplate`${renderComponent($$result, "PublicLayout", $$PublicLayout, {
		"locale": locale,
		"title": metaTitle,
		"description": metaDescription,
		"canonicalPath": canonicalPath,
		"ogTitle": metaTitle,
		"ogDescription": metaDescription,
		"ogImage": product.imageUrls[0],
		"jsonLd": jsonLd
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"><!-- Breadcrumb --><nav aria-label="Breadcrumb" class="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-400"><a href="/" class="hover:text-orange-400">${t(locale, "首頁", "Home")}</a><span>/</span><a href="/products" class="hover:text-orange-400">${t(locale, "產品目錄", "Products")}</a><span>/</span><a${addAttribute(`/products?category=${encodeURIComponent(product.category)}`, "href")} class="hover:text-orange-400">${product.category}</a><span>/</span><span class="truncate font-medium text-neutral-200">${primaryTitle}</span></nav><div class="grid gap-10 lg:grid-cols-12"><!-- Image Gallery (Interactive React Island) --><div class="lg:col-span-6">${renderComponent($$result, "ProductGallery", ProductGallery, {
		"client:load": true,
		"imageUrls": product.imageUrls,
		"title": primaryTitle,
		"client:component-hydration": "load",
		"client:component-path": "@/components/public/ProductGallery",
		"client:component-export": "ProductGallery"
	})}</div><!-- Product Info & Specs --><div class="lg:col-span-6"><div class="flex flex-wrap items-center gap-2.5"><span class="inline-flex items-center gap-1 rounded border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-400">${renderComponent($$result, "CategoryIcon", CategoryIcon, {
		"category": product.category,
		"className": "h-3.5 w-3.5"
	})}${product.category}</span><span class="rounded border border-neutral-800 bg-neutral-900 px-2.5 py-1 font-mono text-xs text-neutral-300">SKU: ${product.sku}</span></div><h1 class="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">${primaryTitle}</h1>${secondaryTitle && renderTemplate`<p class="mt-1.5 text-lg font-medium text-neutral-400">${secondaryTitle}</p>`}<!-- Price Block --><div class="mt-6 rounded-lg border border-neutral-800 bg-neutral-900 p-5"><div class="flex flex-wrap items-baseline gap-2"><span class="text-3xl font-semibold text-orange-400">${formatHkdFromCents(product.unitPriceCents)}</span><span class="text-sm text-neutral-400">/ ${product.unit}</span></div><p class="mt-1.5 text-xs text-neutral-400">${t(locale, "所有價格均以港幣計算。大量訂購或訂造尺寸可另議優惠並提供正式報價單。", `${DEFAULT_COMPANY_PROFILE.currencyNote}. Bulk order pricing & custom sizing available upon formal quotation.`)}</p></div><!-- Descriptions -->${(product.descriptionEn || product.descriptionZh) && renderTemplate`<div class="mt-6 space-y-3 text-sm leading-relaxed text-neutral-300">${locale === "zh" ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`${product.descriptionZh && renderTemplate`<p class="whitespace-pre-line">${product.descriptionZh}</p>`}${product.descriptionEn && renderTemplate`<p${addAttribute(`whitespace-pre-line ${product.descriptionZh ? "border-t border-neutral-800 pt-3 text-neutral-400" : "text-neutral-300"}`, "class")}>${product.descriptionEn}</p>`}` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`${product.descriptionEn && renderTemplate`<p class="whitespace-pre-line">${product.descriptionEn}</p>`}${product.descriptionZh && renderTemplate`<p${addAttribute(`whitespace-pre-line ${product.descriptionEn ? "border-t border-neutral-800 pt-3 text-neutral-400" : "text-neutral-300"}`, "class")}>${product.descriptionZh}</p>`}` })}`}</div>`}<!-- Specifications Table --><div class="mt-7 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900"><div class="border-b border-neutral-800 bg-black/60 px-4 py-2.5 text-xs font-semibold tracking-wider text-neutral-300 uppercase">${t(locale, "產品規格", "Specifications")}</div><dl class="divide-y divide-neutral-800 text-sm"><div class="grid grid-cols-3 gap-4 px-4 py-3"><dt class="font-medium text-neutral-400">${t(locale, "產品編號 (SKU)", "SKU")}</dt><dd class="col-span-2 font-mono text-white">${product.sku}</dd></div><div class="grid grid-cols-3 gap-4 px-4 py-3"><dt class="font-medium text-neutral-400">${t(locale, "尺寸 (長×闊×高)", "Dimensions (L×W×H)")}</dt><dd class="col-span-2 text-white">${product.lengthMm || product.widthMm || product.heightMm ? renderTemplate`<span>${[
		product.lengthMm ? `${t(locale, "長", "L")} ${product.lengthMm}mm` : null,
		product.widthMm ? `${t(locale, "闊", "W")} ${product.widthMm}mm` : null,
		product.heightMm ? `${t(locale, "高", "H")} ${product.heightMm}mm` : null
	].filter(Boolean).join(" × ")}</span>` : product.dimensionsText || t(locale, "可按現場度尺訂造", "Custom dimensions available upon site check")}</dd></div><div class="grid grid-cols-3 gap-4 px-4 py-3"><dt class="font-medium text-neutral-400">${t(locale, "物料", "Materials")}</dt><dd class="col-span-2 text-white">${product.materials.length > 0 ? product.materials.join(", ") : "—"}</dd></div><div class="grid grid-cols-3 gap-4 px-4 py-3"><dt class="font-medium text-neutral-400">${t(locale, "顏色", "Colors")}</dt><dd class="col-span-2 text-white">${product.colors.length > 0 ? product.colors.join(", ") : "—"}</dd></div><div class="grid grid-cols-3 gap-4 px-4 py-3"><dt class="font-medium text-neutral-400">${t(locale, "計價單位", "Unit")}</dt><dd class="col-span-2 text-white">${product.unit}</dd></div></dl></div><!-- Quick Ordering Facts (SEO & GEO) --><div class="mt-5 rounded-lg border border-orange-500/20 bg-orange-500/5 p-4 text-xs text-neutral-300"><p class="font-semibold text-orange-400">${t(locale, "採購摘要", "Quick Ordering Facts")}</p><p class="mt-1.5 leading-relaxed">${t(locale, `${primaryTitle} (${product.sku}) 參考單價為 ${formatHkdFromCents(product.unitPriceCents)} / ${product.unit}。交貨及安裝期按訂購數量及訂造要求於正式報價單確認，標準付款條款為貨到支票結算。`, `${product.titleEn} (${product.sku}) is available in Hong Kong at ${formatHkdFromCents(product.unitPriceCents)} per ${product.unit}${product.dimensionsText ? ` (${product.dimensionsText})` : ""}. Delivery & installation schedule is confirmed per order on the official quotation. Payment: ${DEFAULT_COMPANY_PROFILE.defaultPaymentTerms}`)}</p></div><!-- Trade Assurances --><ul class="mt-5 space-y-1.5 text-xs text-neutral-400"><li class="flex items-center gap-2">${renderComponent($$result, "Check", Check, { "className": "h-3.5 w-3.5 text-orange-400" })}<span>${t(locale, "按訂單款式及項目進度靈活安排送貨及專業安裝", "Flexible delivery & on-site installation scheduled per quotation")}</span></li><li class="flex items-center gap-2">${renderComponent($$result, "Check", Check, { "className": "h-3.5 w-3.5 text-orange-400" })}<span>${t(locale, "香港工程訂單可安排免費上門度尺", "Free Hong Kong site measurement for project orders")}</span></li></ul><!-- CTAs --><div class="mt-7 flex flex-wrap gap-3"><a${addAttribute(quoteHref, "href")} class="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-orange-500 px-5 py-3 text-sm font-semibold text-neutral-950 shadow-xs transition-colors hover:bg-orange-400 sm:flex-initial"><span>${t(locale, "索取此產品報價", "Request Quote")}</span>${renderComponent($$result, "ArrowRight", ArrowRight, { "className": "h-4 w-4" })}</a><a${addAttribute(`tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`, "href")} class="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-medium text-neutral-100 transition-colors hover:border-orange-500/50 hover:bg-neutral-800">${renderComponent($$result, "Phone", Phone, { "className": "h-4 w-4 text-orange-400" })}<span>Tel: ${DEFAULT_COMPANY_PROFILE.phone}</span></a></div><div class="mt-6"><a href="/products" class="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-orange-400">${renderComponent($$result, "ArrowLeft", ArrowLeft, { "className": "h-3.5 w-3.5" })}<span>${t(locale, "返回產品目錄", "Back to Products")}</span></a></div></div></div></div>` })}`;
}, "/src/pages/products/[id].astro", void 0);
var $$file = "C:/Users/brian/Documents/excellent-furniture-platform/apps/web/src/pages/products/[id].astro";
var $$url = "/products/[id]";
// \0virtual:astro:page:src/pages/products/[id]@_@astro
var page = () => _id__exports;
export { page };
