globalThis.process ??= {};
globalThis.process.env ??= {};
import { r as __toESM, t as __commonJSMin } from "./rolldown-runtime_SJECZJSh.mjs";
import { _ as addAttribute, b as createAstro, f as renderTemplate, l as renderSlot, m as renderHead, r as renderComponent, y as unescapeHTML } from "./compiler_t9ZjuHk0.mjs";
import { t as require_react } from "./react_DW_IwCvM.mjs";
import { t as createComponent } from "./global_BIXGu_CO.mjs";
import { d as DEFAULT_COMPANY_PROFILE, t as COMPANY_FAX, u as toAbsoluteUrl } from "./seo_2j-0LyUa.mjs";
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var import_react$1 = /* @__PURE__ */ __toESM(require_react(), 1), import_react = /* @__PURE__ */ __toESM(require_react());
var toKebabCase = (value) => (value.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
	if (iconNode == null) throw new Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: toKebabCase(iconName),
		size: 24,
		node: iconNode,
		...aliases.length > 0 ? { aliases } : {}
	};
}
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase = (string) => {
	let out = "";
	let upperNext = false;
	for (const ch of string) {
		if (ch === "-" || ch === "_" || ch <= " ") {
			upperNext = out.length > 0;
			continue;
		}
		if (out.length === 0) out += ch.toLowerCase();
		else out += upperNext ? ch.toUpperCase() : ch;
		upperNext = false;
	}
	return out;
};
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses = (...classes) => {
	const tokens = /* @__PURE__ */ new Set();
	for (const cls of classes) {
		if (typeof cls !== "string") continue;
		for (const token of cls.split(/\s+/)) if (token) tokens.add(token);
	}
	return [...tokens].join(" ");
};
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
	return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
	const attributeNames = params.attributeNames ?? {};
	const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
	const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
	const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
	const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
	const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
	const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
	const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
	let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
	if (params.absoluteStrokeWidth) {
		const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
		if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
	}
	return [
		"svg",
		{
			...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
				attrs[getAttributeName(attrName)] = value;
				return attrs;
			}, {}),
			..."color" in params && params.color && { [getAttributeName("stroke")]: params.color },
			..."size" in params && isDefined(params.size) && {
				[getAttributeName("width")]: params.size,
				[getAttributeName("height")]: params.size
			},
			..."width" in params && isDefined(params.width) && { [getAttributeName("width")]: params.width },
			..."height" in params && isDefined(params.height) && { [getAttributeName("height")]: params.height },
			[getAttributeName("stroke-width")]: calculatedStrokeWidth,
			...className && { [getAttributeName("class")]: className },
			[getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
			...params.hasA11yProp === false ? { [getAttributeName("aria-hidden")]: "true" } : {},
			..."attributes" in params && params.attributes
		},
		icon.node.map((child) => {
			const [name, attrs, children] = child;
			const nextAttrs = params.nonScalingStroke ? {
				[getAttributeName("vector-effect")]: "non-scaling-stroke",
				...attrs
			} : attrs;
			return children ? [
				name,
				nextAttrs,
				children
			] : [name, nextAttrs];
		})
	];
}
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
	return buildLucideIconNode(icon, {
		...params,
		attributeNames: {
			...params.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp = (props) => {
	if (props == null || typeof props !== "object") return false;
	for (const prop in props) if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) return true;
	return false;
};
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/context.mjs
var LucideContext = (0, import_react$1.createContext)({});
var useLucideContext = () => (0, import_react$1.useContext)(LucideContext);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/Icon.mjs
/**
* @license lucide-react v1.91.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Icon = (0, import_react$1.forwardRef)(({ color, size, width, height, strokeWidth, absoluteStrokeWidth, nonScalingStroke, className = "", children, iconNode = [], icon = {
	node: iconNode,
	aliases: [],
	size: 24
}, ...rest }, ref) => {
	const { size: contextSize = 24, strokeWidth: contextStrokeWidth = 2, absoluteStrokeWidth: contextAbsoluteStrokeWidth = false, nonScalingStroke: contextNonScalingStroke = false, color: contextColor = "currentColor", className: contextClass = "" } = useLucideContext() ?? {};
	const hasAccessibleProp = hasA11yProp(rest);
	const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
		color: color ?? contextColor,
		width: width ?? size ?? contextSize,
		height: height ?? size ?? contextSize,
		strokeWidth: strokeWidth ?? contextStrokeWidth,
		absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
		nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
		className: mergeClasses(contextClass, className),
		hasA11yProp: hasAccessibleProp,
		attributes: rest
	});
	return (0, import_react$1.createElement)(name, {
		ref,
		...svgAttributes
	}, [...builtIconNode.map(([tag, attrs]) => (0, import_react$1.createElement)(tag, attrs)), ...Array.isArray(children) ? children : [children]]);
});
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
	const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
	const Component = (0, import_react$1.forwardRef)(({ className, ...props }, ref) => (0, import_react$1.createElement)(Icon, {
		ref,
		icon: iconData,
		className,
		...props
	}));
	if (iconData.name) Component.displayName = toPascalCase(iconData.name);
	return Component;
}
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/arrow-right.mjs
var __iconData$8 = {
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
};
__iconData$8.node;
var ArrowRight = createLucideIcon(__iconData$8);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up-right.mjs
var __iconData$7 = {
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
};
__iconData$7.node;
var ArrowUpRight = createLucideIcon(__iconData$7);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs
var __iconData$6 = {
	name: "clock",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "M12 6v6l4 2",
		key: "mmk7yg"
	}]]
};
__iconData$6.node;
var Clock = createLucideIcon(__iconData$6);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/globe.mjs
var __iconData$5 = {
	name: "globe",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
			key: "13o1zl"
		}],
		["path", {
			d: "M2 12h20",
			key: "9i4pu4"
		}]
	]
};
__iconData$5.node;
var Globe = createLucideIcon(__iconData$5);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/map-pin.mjs
var __iconData$4 = {
	name: "map-pin",
	size: 24,
	node: [["path", {
		d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
		key: "1r0f0z"
	}], ["circle", {
		cx: "12",
		cy: "10",
		r: "3",
		key: "ilqhr7"
	}]]
};
__iconData$4.node;
var MapPin = createLucideIcon(__iconData$4);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/menu.mjs
var __iconData$3 = {
	name: "menu",
	size: 24,
	node: [
		["path", {
			d: "M4 5h16",
			key: "1tepv9"
		}],
		["path", {
			d: "M4 12h16",
			key: "1lakjw"
		}],
		["path", {
			d: "M4 19h16",
			key: "1djgab"
		}]
	]
};
__iconData$3.node;
var Menu = createLucideIcon(__iconData$3);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/phone.mjs
var __iconData$2 = {
	name: "phone",
	size: 24,
	node: [["path", {
		d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",
		key: "9njp5v"
	}]]
};
__iconData$2.node;
var Phone = createLucideIcon(__iconData$2);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/printer.mjs
var __iconData$1 = {
	name: "printer",
	size: 24,
	node: [
		["path", {
			d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",
			key: "143wyd"
		}],
		["path", {
			d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",
			key: "1itne7"
		}],
		["rect", {
			x: "6",
			y: "14",
			width: "12",
			height: "8",
			rx: "1",
			key: "1ue0tg"
		}]
	]
};
__iconData$1.node;
var Printer = createLucideIcon(__iconData$1);
// ../../node_modules/.pnpm/lucide-react@1.91.0_@types+react@19.3.3_react@19.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs
var __iconData = {
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
};
__iconData.node;
var X = createLucideIcon(__iconData);
// src/lib/i18n.ts
var LOCALE_COOKIE_NAME = "eof_lang";
function normalizeLocale(raw) {
	return raw === "en" ? "en" : "zh";
}
function t(locale, zh, en) {
	return locale === "en" ? en : zh;
}
// ../../node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = Symbol.for("react.fragment");
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// ../../node_modules/.pnpm/react@19.3.1/node_modules/react/jsx-runtime.js
var require_jsx_runtime = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_jsx_runtime_production();
}));
// src/components/public/SiteHeader.tsx
var import_jsx_runtime = require_jsx_runtime();
var NAV_ITEMS = [
	{
		href: "/",
		labelZh: "首頁",
		labelEn: "Home"
	},
	{
		href: "/products",
		labelZh: "產品目錄",
		labelEn: "Products"
	},
	{
		href: "/cases",
		labelZh: "項目案例",
		labelEn: "Projects"
	},
	{
		href: "/contact",
		labelZh: "聯絡我們",
		labelEn: "Contact"
	}
];
function isNavActive(pathname, href) {
	if (href === "/") return pathname === "/";
	return pathname === href || pathname.startsWith(`${href}/`);
}
function SiteHeader({ locale, pathname = "/" }) {
	const [activeLocale, setActiveLocale] = (0, import_react.useState)(locale);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setActiveLocale(locale);
	}, [locale]);
	function switchLocale(next) {
		if (next === activeLocale) return;
		setActiveLocale(next);
		document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
		window.location.reload();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-40 border-b border-neutral-800 bg-neutral-950/95 backdrop-blur-md",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-neutral-800 bg-black text-neutral-300",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6 lg:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "truncate font-medium tracking-wide",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-orange-400",
								children: DEFAULT_COMPANY_PROFILE.nameZh
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mx-2 text-neutral-600",
								children: "|"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(activeLocale, "香港商業辦公家俬及寫字樓工程專家", "B2B Office Furniture & Turnkey Fit-Out · Hong Kong") })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex shrink-0 items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: `tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`,
							className: "hidden items-center gap-1.5 font-medium text-neutral-200 transition-colors hover:text-orange-400 sm:inline-flex",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3.5 w-3.5 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Tel: ", DEFAULT_COMPANY_PROFILE.phone] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "group",
							"aria-label": "Language Switcher",
							className: "inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-neutral-900 p-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "ml-1.5 h-3 w-3 text-orange-400" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => switchLocale("zh"),
									className: `rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${activeLocale === "zh" ? "bg-orange-500 text-neutral-950" : "text-neutral-300 hover:text-white"}`,
									children: "繁中"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => switchLocale("en"),
									className: `rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${activeLocale === "en" ? "bg-orange-500 text-neutral-950" : "text-neutral-300 hover:text-white"}`,
									children: "EN"
								})
							]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/",
						className: "group flex items-center gap-3 focus:outline-none",
						onClick: () => setMobileOpen(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-orange-500/40 bg-white p-0.5 shadow-xs transition-transform group-hover:scale-105",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: "/images/logo.jpg",
								alt: "Excellent Office Furniture Limited Logo",
								className: "h-full w-full object-contain"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate text-sm font-semibold tracking-wider text-white uppercase sm:text-base",
								children: t(activeLocale, "卓越辦公家俬有限公司", "Excellent Office Furniture")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate text-xs text-neutral-400",
								children: t(activeLocale, "Excellent Office Furniture Limited · 觀塘", "卓越辦公家俬有限公司 · Kwun Tong")
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Primary",
						className: "hidden items-center gap-1 lg:flex",
						children: NAV_ITEMS.map((item) => {
							const active = isNavActive(pathname, item.href);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: item.href,
								className: `rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${active ? "border border-orange-500/30 bg-orange-500/15 text-orange-400" : "text-neutral-300 hover:bg-neutral-900 hover:text-white"}`,
								children: t(activeLocale, item.labelZh, item.labelEn)
							}, item.href);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "/contact",
							className: "hidden items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 shadow-xs transition-colors hover:bg-orange-400 sm:inline-flex",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(activeLocale, "索取報價", "Request a Quote") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-expanded": mobileOpen,
							"aria-label": mobileOpen ? "Close navigation menu" : "Open navigation menu",
							onClick: () => setMobileOpen((prev) => !prev),
							className: "inline-flex items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 p-2 text-neutral-200 transition-colors hover:bg-neutral-800 lg:hidden",
							children: mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
						})]
					})
				]
			}),
			mobileOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-neutral-800 bg-neutral-950 px-4 py-4 shadow-sm lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Mobile",
					className: "flex flex-col gap-1.5",
					children: [NAV_ITEMS.map((item) => {
						const active = isNavActive(pathname, item.href);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: item.href,
							onClick: () => setMobileOpen(false),
							className: `flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${active ? "border border-orange-500/30 bg-orange-500/15 text-orange-400" : "text-neutral-300 hover:bg-neutral-900 hover:text-white"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(activeLocale, item.labelZh, item.labelEn) })
						}, item.href);
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/contact",
						onClick: () => setMobileOpen(false),
						className: "mt-2 inline-flex items-center justify-center gap-1.5 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(activeLocale, "索取報價", "Request a Quote") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" })]
					})]
				})
			})
		]
	});
}
// src/components/public/SiteFooter.tsx
function SiteFooter({ locale }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: "border-t border-neutral-800 bg-black text-neutral-300",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-10 md:grid-cols-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "md:col-span-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-orange-500/40 bg-white p-0.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/images/logo.jpg",
										alt: "Excellent Office Furniture Limited Logo",
										className: "h-full w-full object-contain"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-base font-semibold tracking-wide text-white",
									children: t(locale, "卓越辦公家俬有限公司", DEFAULT_COMPANY_PROFILE.nameLegalEn)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-400",
									children: t(locale, DEFAULT_COMPANY_PROFILE.nameLegalEn, "卓越辦公家俬有限公司")
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-md text-sm leading-relaxed text-neutral-400",
								children: t(locale, "專為香港商業寫字樓、機構及企業提供模組化工作檯組、隔音屏風、人體工學座椅及一站式寫字樓工程方案。", "Serving Hong Kong commercial offices, institutions, and enterprise workspaces with modular workstations, acoustic partitions, ergonomic seating, and bespoke fit-out solutions.")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 inline-flex items-center rounded border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-medium text-orange-300",
								children: [
									DEFAULT_COMPANY_PROFILE.currency,
									" ·",
									" ",
									t(locale, "所有價格均以港幣計算", DEFAULT_COMPANY_PROFILE.currencyNote)
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "md:col-span-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-semibold tracking-wider text-neutral-400 uppercase",
							children: t(locale, "快速連結", "Quick Links")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-4 space-y-2.5 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/",
									className: "inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "首頁", "Home") })]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/products",
									className: "inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "產品目錄", "Products") })]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/cases",
									className: "inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "項目案例", "Projects") })]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/contact",
									className: "inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-orange-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "索取報價", "Request a Quote") })]
								}) })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "md:col-span-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-semibold tracking-wider text-neutral-400 uppercase",
							children: t(locale, "陳列室及辦事處", "Showroom & Office")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-4 space-y-3 text-sm text-neutral-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-0.5 h-4 w-4 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "九龍觀塘偉業街221號美德工業大廈2樓F座229室", DEFAULT_COMPANY_PROFILE.addressEn) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `tel:${DEFAULT_COMPANY_PROFILE.phone.replace(/\s+/g, "")}`,
										className: "font-medium text-white transition-colors hover:text-orange-400",
										children: ["Tel: ", DEFAULT_COMPANY_PROFILE.phone]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-medium text-neutral-200",
										children: ["Fax: ", COMPANY_FAX]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "mt-0.5 h-4 w-4 shrink-0 text-orange-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "星期一至五 09:00 – 18:00 · 星期六 09:00 – 13:00 (敬請預約)", "Mon – Fri 09:00 – 18:00 · Sat 09:00 – 13:00 (By Appointment)") })]
								})
							]
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 flex flex-col items-start justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"© ",
					(/* @__PURE__ */ new Date()).getFullYear(),
					" ",
					DEFAULT_COMPANY_PROFILE.nameLegalEn,
					". All rights reserved."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(locale, "香港九龍觀塘", "Kwun Tong, Kowloon, Hong Kong") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/llms.txt",
						className: "text-neutral-500 transition-colors hover:text-orange-400",
						children: "AI Summary"
					})]
				})]
			})]
		})
	});
}
// src/layouts/PublicLayout.astro
createAstro("https://astro.build");
var $$PublicLayout = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$PublicLayout;
	const DEFAULT_TITLE = "Excellent Office Furniture Limited | 卓越辦公家俬有限公司";
	const DEFAULT_DESCRIPTION = "Hong Kong B2B commercial office furniture supplier in Kwun Tong: 40mm acoustic office partitions, modular workstations, ergonomic chairs, steel filing cabinets, and turnkey fit-out.";
	const { locale, title, description = DEFAULT_DESCRIPTION, canonicalPath, ogType = "website", ogTitle, ogDescription, ogImage, noindex = false, jsonLd } = Astro.props;
	const fullTitle = title ? `${title} | Excellent Office Furniture Limited` : DEFAULT_TITLE;
	const resolvedOgTitle = ogTitle ?? fullTitle;
	const resolvedOgDescription = ogDescription ?? description;
	const canonicalUrl = canonicalPath ? toAbsoluteUrl(canonicalPath) : toAbsoluteUrl(Astro.url.pathname);
	const resolvedOgImage = ogImage ? ogImage.startsWith("http") ? ogImage : toAbsoluteUrl(ogImage) : toAbsoluteUrl("/images/logo.jpg");
	const jsonLdList = jsonLd ? Array.isArray(jsonLd) ? jsonLd : [jsonLd] : [];
	return renderTemplate`<html${addAttribute(locale === "zh" ? "zh-HK" : "en", "lang")}><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${fullTitle}</title><meta name="description"${addAttribute(description, "content")}><meta name="keywords" content="Hong Kong office furniture, 辦公家俬, 寫字樓屏風, 辦公椅, 工作檯組, Kwun Tong office furniture, 40mm office partition, turnkey office fit-out Hong Kong, Excellent Office Furniture Limited, 卓越辦公家俬"><meta name="robots"${addAttribute(noindex ? "noindex, nofollow" : "index, follow", "content")}><link rel="canonical"${addAttribute(canonicalUrl, "href")}><link rel="icon" href="/images/logo.jpg"><link rel="apple-touch-icon" href="/images/logo.jpg"><!-- Open Graph --><meta property="og:type"${addAttribute(ogType, "content")}><meta property="og:locale" content="zh_HK"><meta property="og:locale:alternate" content="en_HK"><meta property="og:site_name"${addAttribute(DEFAULT_TITLE, "content")}><meta property="og:title"${addAttribute(resolvedOgTitle, "content")}><meta property="og:description"${addAttribute(resolvedOgDescription, "content")}><meta property="og:url"${addAttribute(canonicalUrl, "content")}><meta property="og:image"${addAttribute(resolvedOgImage, "content")}><!-- Twitter --><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title"${addAttribute(resolvedOgTitle, "content")}><meta name="twitter:description"${addAttribute(resolvedOgDescription, "content")}><meta name="twitter:image"${addAttribute(resolvedOgImage, "content")}>${jsonLdList.map((entry) => renderTemplate`<script type="application/ld+json">${unescapeHTML(JSON.stringify(entry))}<\/script>`)}${renderHead($$result)}</head><body class="min-h-screen bg-neutral-950 text-neutral-100 antialiased"><div class="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">${renderComponent($$result, "SiteHeader", SiteHeader, {
		"client:load": true,
		"locale": locale,
		"pathname": Astro.url.pathname,
		"client:component-hydration": "load",
		"client:component-path": "@/components/public/SiteHeader",
		"client:component-export": "SiteHeader"
	})}<main class="flex-1">${renderSlot($$result, $$slots["default"])}</main>${renderComponent($$result, "SiteFooter", SiteFooter, { "locale": locale })}</div></body></html>`;
}, "/src/layouts/PublicLayout.astro", void 0);
// src/lib/i18n-server.ts
function getServerLocale(cookies) {
	try {
		return normalizeLocale(cookies?.get(LOCALE_COOKIE_NAME)?.value);
	} catch {
		return "zh";
	}
}
export { X as a, MapPin as c, createLucideIcon as d, t as i, Clock as l, $$PublicLayout as n, Printer as o, require_jsx_runtime as r, Phone as s, getServerLocale as t, ArrowRight as u };
