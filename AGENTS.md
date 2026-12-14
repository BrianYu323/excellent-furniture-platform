# Project Rules: Excellent Office Furniture B2B Platform

## Architecture & Tech Stack
- Monorepo managed by `pnpm` workspaces + `Turborepo`.
- `apps/web`: Next.js (App Router, TypeScript, Tailwind CSS).
- `apps/api`: NestJS (TypeScript, Prisma, PostgreSQL, BullMQ + Redis, Swagger).
- `packages/shared`: Shared Zod schemas, constants, and pure pricing helpers (`@repo/shared`).

## Hard Engineering Rules (Never Violate)
1. **Zero AI for Money:** Never use LLMs for arithmetic, totals, discounts, or document numbering. All calculations MUST use `calculateDocumentTotals` from `@repo/shared`.
2. **Integer Cents Only:** Store and calculate all HKD amounts as integers in cents (e.g., `HK$1,400` = `140000`). Never use floating-point numbers for money.
3. **Immutable Document Snapshots:** Quotations, Invoices, and Receipts must snapshot company letterhead, customer info, and line-item prices/descriptions so future product edits never alter historical documents.
4. **Concurrency-Safe Numbering:** Document numbers (`SQ YYYY-NNNNNN`, `INV YYYY-NNNNNN`, `REC YYYY-NNNNNN`) must be generated inside a PostgreSQL transaction using `SELECT ... FOR UPDATE` on `document_sequences`.
5. **Package Manager:** Always use `pnpm`. Never run `npm install` or `yarn`.
6. **Privacy:** Never commit raw client PDFs inside `docs/reference/` to Git.