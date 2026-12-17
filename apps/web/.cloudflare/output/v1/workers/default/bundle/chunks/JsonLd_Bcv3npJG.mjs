globalThis.process ??= {};
globalThis.process.env ??= {};
import { r as require_jsx_runtime } from "./i18n-server_DObPSZ06.mjs";
// src/components/seo/JsonLd.tsx
var import_jsx_runtime = require_jsx_runtime();
function JsonLd({ data }) {
	const serialized = JSON.stringify(data).replace(/</g, "\\u003c");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		type: "application/ld+json",
		dangerouslySetInnerHTML: { __html: serialized }
	});
}
export { JsonLd as t };
