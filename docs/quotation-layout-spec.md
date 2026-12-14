# Quotation Layout Specification

Source of truth: `docs/reference/IMG_20261126_0002.pdf`

## 1. Company Letterhead

- **Logo (Top Left):** Stylized 3x3 grid representing an office partition/panel layout with `EX` inside the center tile.
- **English Company Name:** `EXCELLENT OFFICE FURNITURE LIMITED`
- **Chinese Company Name (on company chop):** `卓越`
- **Company Chop Text:** Outer ring reads `EXCELLENT OFFICE SUPPLIES` and `25450405` (with `卓越` in the center). Note: the printed legal heading immediately above the chop is `Excellent Office Furniture Limited`.
- **Telephone:** `2545 0405` (printed at top right as `Tel: 2545 0405`).
- **Address:** `Room 229, Unit F, 2/F Mai Tak Ind. Bldg., 221 Wai Yip Street, Kwun Tong, Kowloon`
- **Divider:** Full-width horizontal rule separating the letterhead from the customer/document metadata block.

## 2. Document Title & Header Metadata

- **Document Title:** Centered bold uppercase `QUOTATION` below the metadata block (equivalent documents: `INVOICE`, `RECEIPT`).
- **Two-Column Header Block:**
  - **Left Column (Customer & Billing Info):**
    - `To:` Customer legal/organization name (e.g. `The Hong Kong Polytechnic University`)
    - Billing `Address`: Indented multi-line address directly under `To:` (e.g. `PQ 806 , HK Poly U , Hung Hom ,` / `Kowloon.`)
    - `Attn :` Attention contact name (e.g. `Ms. Janet Leung`)
    - `Tel :` Customer telephone (e.g. `2766 4239`)
  - **Right Column (Document Control Metadata):**
    - `Date :` Issue date formatted as `DD MMM. YYYY` (e.g. `26 Nov. 2026`)
    - `Sales :` Sales representative name (e.g. `Sam Yu`)
    - `Ref :` Canonical document number format `<PREFIX> <YYYY>-<NNNNNN>` (e.g. `SQ 2026-018611`; printed visually with spaces around the hyphen on the physical document)
    - **Prefix Mapping:**
      - Quotation: `SQ` (`SQ YYYY-NNNNNN`)
      - Invoice: `INV` (`INV YYYY-NNNNNN`)
      - Receipt: `REC` (`REC YYYY-NNNNNN`)

## 3. Body Table Structure

- **Column Headers (underlined):**
  1. `Item` (optional item number; left blank in the reference PDF)
  2. `Description`
  3. `Quantity`
  4. `Unit Price`
  5. `Amount`
- **Site Address Row:**
  - Appears at the top of the `Description` column in bold underlined text: `Site Address : PQ 719`
  - Stored separately from billing `customerAddress` as nullable `siteAddress` so installation/delivery site locations stay distinct from billing addresses.
- **Mixed Ordered Line Items (`sortOrder` 0..4):**
  - Supports three `LineItemType` variants rendered in strict `sortOrder`:
    1. `NOTE` (`sortOrder: 0`): Bold section header `40 mm Thick Office Panel` — `quantity`, `unit`, `unitPriceCents`, `lineTotalCents` are all `null`.
    2. `PRODUCT` (`sortOrder: 1`): `Clear Glass / Frosted Glass / Fabric / Metal Panel` + `Size : 1000 W x 1800 H mm` | `1 no.` | `HK$1,400` (`140000` cents) | `HK$1,400` (`140000` cents).
    3. `PRODUCT` (`sortOrder: 2`): `Frosted Glass / Fabric / Metal Panel` + `Size : 1000 W x 1500 H mm` | `5 nos.` | `HK$1,100` (`110000` cents) | `HK$5,500` (`550000` cents).
    4. `NOTE` (`sortOrder: 3`): `Frame & Metal Panel Color : White` / `Fabric Color : Light Blue ( To be confirmed )` — `quantity`, `unit`, `unitPriceCents`, `lineTotalCents` are all `null`.
    5. `SERVICE` (`sortOrder: 4`): `Supply Labour and Wall Mount Fixer to Fixed the Panel on the Wall` | `1 Job.` | `HK$300` (`30000` cents) | `HK$300` (`30000` cents).
- **Totals Footer:**
  - Horizontal rule spanning the `Description` through `Amount` columns.
  - Right-aligned total label and formatted HKD amount: `Total Amount:HK$7,200` (`720000` cents = `1*140000 + 5*110000 + 1*30000`).

## 4. Footer Commercial Terms & Signature Blocks

- **Terms & Conditions (bold underlined header `Terms & Conditions:`):**
  - `Validity` : `30 days subject to goods unsold and our final confirmation`
  - `Delivery` : `After Confirmed Your Order within 28 Days.` (bold in reference)
  - `Payment` : `Cheque After Delivery.`
  - Currency note (indented under terms): `All prices are quoted in HK Dollars`
- **Dual Signature Blocks (Side-by-Side):**
  - **Left Block (Company):**
    - Top label: `Excellent Office Furniture Limited`
    - Middle: Company chop (`EXCELLENT OFFICE SUPPLIES` / `卓越` / `25450405`) + handwritten authorized signature across the signature rule
    - Bottom label under rule: `Authorized Signature`
  - **Right Block (Customer):**
    - Top label: `Confirmed & Accepted By:`
    - Middle: Blank space above signature rule for customer chop and signature
    - Bottom label under rule: `Signature w/Chop & Date`
