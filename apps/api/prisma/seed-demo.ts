import "dotenv/config";
import { PrismaClient, type ProductStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_COMPANY_PROFILE,
  calculateDocumentTotals,
  formatDocumentNumber,
  formatHkdFromCents,
  type DocumentItemInput,
} from "@repo/shared";

const prisma = new PrismaClient();

interface DemoProductSpec {
  sku: string;
  slug: string;
  titleEn: string;
  titleZh: string;
  category: string;
  descriptionEn: string;
  descriptionZh: string;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  materials: string[];
  colors: string[];
  unit: string;
  unitPriceCents: number;
  status: ProductStatus;
}

function buildDimensionsText(p: DemoProductSpec): string {
  return `Size : ${p.lengthMm} L x ${p.widthMm} W x ${p.heightMm} H mm`;
}

// 40 distinct products across 7 commercial office furniture categories
const DEMO_PRODUCTS: DemoProductSpec[] = [
  // 1. Office Partitions (6)
  {
    sku: "EX-PNL-40-1000X1800",
    slug: "40mm-office-panel-1000x1800",
    titleEn: "40 mm Thick Office Panel (Clear Glass / Frosted Glass / Fabric / Metal)",
    titleZh: "40mm 鋁合金組合寫字樓屏風（清玻璃 / 磨砂玻璃 / 布面 / 鋼板）",
    category: "Office Partitions",
    descriptionEn:
      "Modular 40 mm acoustic aluminium-framed partition panel combining clear glass, frosted glass, fabric, and powder-coated metal sections.",
    descriptionZh:
      "40mm 鋁合金框架組合屏風，結合清玻璃、磨砂玻璃、吸音布面及烤漆鋼板設計，適合香港寫字樓間隔及工作位配置。",
    lengthMm: 1000,
    widthMm: 40,
    heightMm: 1800,
    materials: ["Clear Glass", "Frosted Glass", "Fabric", "Metal"],
    colors: ["White", "Light Blue"],
    unit: "no.",
    unitPriceCents: 140000,
    status: "ACTIVE",
  },
  {
    sku: "EX-PNL-40-1000X1500",
    slug: "40mm-office-panel-1000x1500",
    titleEn: "40 mm Thick Office Panel (Frosted Glass / Fabric / Metal)",
    titleZh: "40mm 寫字樓屏風（磨砂玻璃 / 布面 / 鋼板）",
    category: "Office Partitions",
    descriptionEn:
      "1500 mm height modular partition panel ideal for semi-private open-plan workstations with concealed cable raceway.",
    descriptionZh:
      "1500mm 高半開放式組合屏風，內置隱藏走線槽，兼具採光與私隱度。",
    lengthMm: 1000,
    widthMm: 40,
    heightMm: 1500,
    materials: ["Frosted Glass", "Fabric", "Metal"],
    colors: ["White", "Light Blue"],
    unit: "nos.",
    unitPriceCents: 110000,
    status: "ACTIVE",
  },
  {
    sku: "EX-PNL-40-1200X1200",
    slug: "40mm-low-fabric-panel-1200x1200",
    titleEn: "40 mm Low Fabric Partition Panel (Concealed Raceway)",
    titleZh: "40mm 矮身全布面屏風（附走線槽）",
    category: "Office Partitions",
    descriptionEn:
      "1200 mm seated-height acoustic fabric partition supporting collaborative open-plan office communication.",
    descriptionZh:
      "1200mm 矮身吸音布面屏風，方便同事溝通並保留個人工作空間及電源走線。",
    lengthMm: 1200,
    widthMm: 40,
    heightMm: 1200,
    materials: ["Aluminium Frame", "Acoustic Fabric"],
    colors: ["Charcoal Grey", "Silver Frame"],
    unit: "no.",
    unitPriceCents: 88000,
    status: "ACTIVE",
  },
  {
    sku: "EX-PNL-60-900X1800",
    slug: "60mm-heavy-duty-acoustic-panel-900x1800",
    titleEn: "60 mm Heavy-Duty Acoustic Partition with Double Glazing",
    titleZh: "60mm 加厚雙層玻璃隔音屏風系統",
    category: "Office Partitions",
    descriptionEn:
      "High-NRC 60 mm partition wall engineered for executive cubicles and quiet call zones with internal power/LAN conduits.",
    descriptionZh:
      "60mm 加厚高隔音屏風，配雙層鋼化玻璃及獨立強弱電線槽，適合主管位及電話室間隔。",
    lengthMm: 900,
    widthMm: 60,
    heightMm: 1800,
    materials: ["Double Tempered Glass", "Aluminium", "Rockwool Core"],
    colors: ["Matte Black", "Warm Grey"],
    unit: "no.",
    unitPriceCents: 185000,
    status: "ACTIVE",
  },
  {
    sku: "EX-PNL-DSK-1400X400",
    slug: "clip-on-acrylic-desk-divider-1400",
    titleEn: "Clamp-On Frosted Acrylic & Felt Desk Screen",
    titleZh: "夾檯式磨砂亞加力及毛氈桌面屏風",
    category: "Office Partitions",
    descriptionEn:
      "Tool-free aluminium clamp desk screen providing clean visual separation without drilling existing desktops.",
    descriptionZh:
      "免鑽孔鋁夾式桌面隔板，快速為現有辦公檯增添私隱及吸音效果。",
    lengthMm: 1400,
    widthMm: 18,
    heightMm: 400,
    materials: ["PET Acoustic Felt", "Frosted Acrylic", "Aluminium Clamp"],
    colors: ["Orange Accent", "Dark Slate", "Light Grey"],
    unit: "no.",
    unitPriceCents: 48000,
    status: "ACTIVE",
  },
  {
    sku: "EX-PNL-GLS-DOOR-900",
    slug: "aluminium-framed-partition-door-900",
    titleEn: "Full-Height Aluminium Framed Partition Door Set",
    titleZh: "全高鋁框寫字樓屏風間隔門（配門鎖）",
    category: "Office Partitions",
    descriptionEn:
      "Matching 2100 mm full-height partition door with frosted vision panel, stainless lever handle, and mortise lockset.",
    descriptionZh:
      "2100mm 高鋁合金框屏風間隔門，連磨砂條玻璃視窗及不銹鋼門鎖。",
    lengthMm: 900,
    widthMm: 45,
    heightMm: 2100,
    materials: ["Anodized Aluminium", "Tempered Glass", "Laminate Core"],
    colors: ["Silver", "Matte Black"],
    unit: "set",
    unitPriceCents: 360000,
    status: "ACTIVE",
  },

  // 2. Workstations (7)
  {
    sku: "EX-WKS-1500-2P",
    slug: "modular-2-person-benching-workstation-1500",
    titleEn: "2-Person Modular Benching Workstation with Cable Raceway",
    titleZh: "雙人模組化長條辦公工作檯組（附走線槽及桌面屏風）",
    category: "Workstations",
    descriptionEn:
      "Back-to-back 2-person workstation cluster featuring 25 mm E1 melamine desktop, heavy-duty steel legs, flip-top cable tray, and acoustic desk screen.",
    descriptionZh:
      "對向雙人工作檯組，採用 25mm E1 級防火板檯面、加固粉體烤漆鋼腳、揭蓋式走線盒及桌面吸音屏風。",
    lengthMm: 1500,
    widthMm: 1400,
    heightMm: 750,
    materials: ["E1 Melamine", "Powder-Coated Steel", "Acoustic Fabric"],
    colors: ["Natural Oak / Matte Black", "Pure White / Matte Black"],
    unit: "set",
    unitPriceCents: 460000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-1200-4P",
    slug: "4-person-team-workstation-cluster-2400",
    titleEn: "4-Person Linear Team Workstation Cluster (1200 mm per seat)",
    titleZh: "四人組合團隊辦公檯組（每位 1200mm）",
    category: "Workstations",
    descriptionEn:
      "Compact 4-seat Hong Kong office benching island maximizing seating capacity with shared central power spine.",
    descriptionZh:
      "專為香港寫字樓空間設計的四人對向工作檯組，配共用中央電線槽及桌面隔板。",
    lengthMm: 2400,
    widthMm: 1200,
    heightMm: 750,
    materials: ["E1 Melamine", "Powder-Coated Steel"],
    colors: ["Maple / White", "Walnut / Black"],
    unit: "set",
    unitPriceCents: 820000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-EXEC-1800",
    slug: "executive-l-shape-desk-1800",
    titleEn: "Executive L-Shape Manager Desk with Side Return Cabinet",
    titleZh: "行政主管 L 型寫字檯（連側邊儲物櫃）",
    category: "Workstations",
    descriptionEn:
      "Spacious executive L-shaped workstation with integrated lockable return pedestal, soft-close drawers, and brushed aluminium wire grommets.",
    descriptionZh:
      "寬敞行政人員 L 型辦公檯，配備可鎖側邊抽屜櫃、油壓緩衝路軌及鋁合金出線孔。",
    lengthMm: 1800,
    widthMm: 1600,
    heightMm: 750,
    materials: ["Wood Veneer Melamine", "Steel Frame"],
    colors: ["American Walnut / Black", "Smoked Oak / Charcoal"],
    unit: "set",
    unitPriceCents: 580000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-CEO-2200",
    slug: "director-executive-suite-desk-2200",
    titleEn: "Director Prestige Walnut Desk with Credenza Return",
    titleZh: "董事級胡桃木紋大班檯（連側邊會議櫃）",
    category: "Workstations",
    descriptionEn:
      "Flagship 2.2 m executive desk with leather writing inlay, recessed wireless charger grommet, and full credenza storage unit.",
    descriptionZh:
      "2.2 米旗艦級董事大班檯，配皮革寫字墊、隱藏式無線充電出線蓋及大型側邊檔案櫃。",
    lengthMm: 2200,
    widthMm: 1800,
    heightMm: 760,
    materials: ["Walnut Veneer", "PU Leather Inlay", "Brushed Steel"],
    colors: ["Dark Walnut / Obsidian Black"],
    unit: "set",
    unitPriceCents: 1180000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-STD-1200",
    slug: "standard-single-office-desk-1200",
    titleEn: "Single Straight Staff Desk (1200 x 600 mm)",
    titleZh: "標準單人直線員工辦公檯（1200 x 600mm）",
    category: "Workstations",
    descriptionEn:
      "Practical single-user office desk with dual cable grommets and heavy-duty A-frame steel legs.",
    descriptionZh:
      "實用單人寫字檯，配雙出線孔及穩固 A 字型鋼腳架，適合中小企及學校辦公室。",
    lengthMm: 1200,
    widthMm: 600,
    heightMm: 750,
    materials: ["Melamine", "Steel"],
    colors: ["White", "Light Walnut", "Beech"],
    unit: "no.",
    unitPriceCents: 145000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-SIT-1400",
    slug: "electric-sit-stand-desk-1400",
    titleEn: "Dual-Motor Electric Height-Adjustable Standing Desk",
    titleZh: "雙摩打電動升降辦公檯（記憶高度控制器）",
    category: "Workstations",
    descriptionEn:
      "Whisper-quiet dual-motor sit-stand desk with 4-preset digital memory keypad and anti-collision sensor (620–1260 mm range).",
    descriptionZh:
      "靜音雙摩打電動升降檯，附 4 組記憶高度按鍵及防撞感應保護（升降範圍 620–1260mm）。",
    lengthMm: 1400,
    widthMm: 700,
    heightMm: 1260,
    materials: ["E1 Melamine", "Dual-Motor Steel Column"],
    colors: ["Matte Black", "Pure White", "Oak / Black"],
    unit: "set",
    unitPriceCents: 368000,
    status: "ACTIVE",
  },
  {
    sku: "EX-WKS-TRN-1400",
    slug: "120-degree-3-person-pod-workstation",
    titleEn: "120-Degree 3-Person Collaborative Workstation Pod",
    titleZh: "120 度三人星型組合工作檯島",
    category: "Workstations",
    descriptionEn:
      "Ergonomic 120-degree three-way pod cluster for design studios, customer service teams, and co-working spaces.",
    descriptionZh:
      "120 度三人星型組合工作檯，適合設計團隊、客服部門及共享辦公室空間。",
    lengthMm: 2200,
    widthMm: 2100,
    heightMm: 750,
    materials: ["Melamine", "Steel", "Acoustic Felt"],
    colors: ["White / Orange Screen", "Oak / Charcoal"],
    unit: "set",
    unitPriceCents: 690000,
    status: "ACTIVE",
  },

  // 3. Ergonomic Seating (7)
  {
    sku: "EX-CHR-MESH-PRO",
    slug: "ergonomic-mesh-task-chair-pro",
    titleEn: "Ergonomic Breathable Mesh Task Chair (Adjustable Lumbar & Armrests)",
    titleZh: "人體工學透氣網背辦公椅（可調腰托及扶手）",
    category: "Ergonomic Seating",
    descriptionEn:
      "Commercial-grade breathable Korean mesh task chair with synchronized tilt lock, 3D adjustable armrests, high-density molded seat foam, and Class-4 gas lift.",
    descriptionZh:
      "商用級高透氣韓國網布辦公椅，配同步傾仰鎖定機構、3D 可調扶手、高密度定型海綿座墊及四級防爆氣壓棒。",
    lengthMm: 640,
    widthMm: 620,
    heightMm: 1080,
    materials: ["Breathable Mesh", "Molded Foam", "Nylon & Aluminium Base"],
    colors: ["Charcoal Black", "Slate Grey"],
    unit: "no.",
    unitPriceCents: 128000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-EXEC-HEAD",
    slug: "high-back-mesh-chair-headrest",
    titleEn: "High-Back Full Mesh Executive Chair with Adjustable Headrest",
    titleZh: "高背全網人體工學主管椅（配可調頭枕及鋁合金腳）",
    category: "Ergonomic Seating",
    descriptionEn:
      "Full-mesh seat and backrest ergonomic chair with 4D armrests, seat-depth slider, and polished aluminium 5-star base.",
    descriptionZh:
      "全網布透氣主管辦公椅，配備可調頭枕、座深前後調節、4D 扶手及壓鑄鋁合金五星腳。",
    lengthMm: 680,
    widthMm: 660,
    heightMm: 1240,
    materials: ["Elastomer Full Mesh", "Die-Cast Aluminium"],
    colors: ["Jet Black", "Graphite"],
    unit: "no.",
    unitPriceCents: 238000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-DIR-LTH",
    slug: "director-top-grain-leather-chair",
    titleEn: "Director High-Back Genuine Leather Swivel Chair",
    titleZh: "董事級頭層真皮高背大班椅",
    category: "Ergonomic Seating",
    descriptionEn:
      "Executive boardroom and director chair upholstered in supple black leather with knee-tilt lock mechanism and aluminium armrests.",
    descriptionZh:
      "旗艦級頭層牛皮高背大班椅，備多段傾仰鎖定底盤及鋁合金拋光扶手。",
    lengthMm: 700,
    widthMm: 680,
    heightMm: 1220,
    materials: ["Top-Grain Leather", "Polished Aluminium"],
    colors: ["Classic Black", "Cognac Brown"],
    unit: "no.",
    unitPriceCents: 328000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-CONF-BLK",
    slug: "conference-mid-back-leather-chair",
    titleEn: "Mid-Back PU Leather Conference & Visitor Chair",
    titleZh: "中背仿皮會議及會客椅",
    category: "Ergonomic Seating",
    descriptionEn:
      "Sleek mid-back meeting chair upholstered in easy-clean commercial PU leather on a chrome cantilever or 5-star swivel base.",
    descriptionZh:
      "簡約商務會議椅，選用耐磨易潔商用 PU 皮革配電鍍鋼架或五星轉輪腳座。",
    lengthMm: 580,
    widthMm: 600,
    heightMm: 900,
    materials: ["Commercial PU Leather", "Chrome Steel"],
    colors: ["Jet Black", "Espresso"],
    unit: "no.",
    unitPriceCents: 98000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-VST-SLD",
    slug: "stackable-mesh-visitor-sled-chair",
    titleEn: "Stackable Mesh Back Visitor & Training Chair (Sled Base)",
    titleZh: "可疊放網背弓字腳會客／培訓椅",
    category: "Ergonomic Seating",
    descriptionEn:
      "Lightweight sled-base visitor chair stackable up to 6 high, ideal for meeting rooms, clinics, and training halls.",
    descriptionZh:
      "輕巧弓字腳網背會客椅，最多可疊放 6 張，適合會議室、診所及培訓室。",
    lengthMm: 560,
    widthMm: 550,
    heightMm: 830,
    materials: ["Mesh", "Molded Foam", "Powder-Coated Steel"],
    colors: ["Black", "Orange Seat / Black Frame"],
    unit: "no.",
    unitPriceCents: 58000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-DRF-STL",
    slug: "ergonomic-drafting-high-stool-footring",
    titleEn: "High-Counter Drafting Chair with Chrome Footring",
    titleZh: "高身吧檯／工程繪圖椅（配電鍍腳踏圈）",
    category: "Ergonomic Seating",
    descriptionEn:
      "Extended gas-lift task stool with 360-degree chrome footring for reception counters, labs, and standing-height benches.",
    descriptionZh:
      "加長氣壓桿高身工作椅連電鍍圓形腳踏圈，適合接待櫃台、實驗室及高身工作檯。",
    lengthMm: 600,
    widthMm: 600,
    heightMm: 1180,
    materials: ["Mesh", "Chrome Footring", "Nylon Base"],
    colors: ["Black"],
    unit: "no.",
    unitPriceCents: 112000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CHR-TRN-TAB",
    slug: "folding-training-chair-writing-tablet",
    titleEn: "Nesting Training Chair with Flip-Up Writing Tablet & Casters",
    titleZh: "可摺疊帶寫字板培訓椅（連滑輪）",
    category: "Ergonomic Seating",
    descriptionEn:
      "Mobile seminar chair with flip-up seat for horizontal nesting and 360-degree swiveling writing tablet.",
    descriptionZh:
      "附可旋轉寫字板之滑輪培訓椅，座墊可翻起作橫向疊放收納，節省儲物空間。",
    lengthMm: 620,
    widthMm: 640,
    heightMm: 840,
    materials: ["Mesh", "ABS Tablet", "Steel Frame"],
    colors: ["Black / Dark Grey"],
    unit: "no.",
    unitPriceCents: 92000,
    status: "ACTIVE",
  },

  // 4. Filing & Storage (6)
  {
    sku: "EX-STG-PED-3DR",
    slug: "steel-3-drawer-mobile-pedestal",
    titleEn: "3-Drawer Lockable Steel Mobile Pedestal",
    titleZh: "三桶可鎖鋼製活動矮櫃（配中央鎖及防傾輪）",
    category: "Filing & Storage",
    descriptionEn:
      "Cold-rolled steel under-desk 3-drawer mobile cabinet with central locking system, stationery tray, A4/F4 suspension file drawer, and 5th anti-tilt caster.",
    descriptionZh:
      "冷軋鋼板製造之三桶活動文件櫃，備中央安全鎖、文具盤、F4 吊夾抽屜及防傾倒第五滾輪。",
    lengthMm: 400,
    widthMm: 520,
    heightMm: 600,
    materials: ["Cold-Rolled Steel", "Powder Coating"],
    colors: ["Matte Black", "Off-White", "Light Grey"],
    unit: "no.",
    unitPriceCents: 68000,
    status: "ACTIVE",
  },
  {
    sku: "EX-STG-LAT-4DR",
    slug: "heavy-duty-4-drawer-lateral-filing-cabinet",
    titleEn: "4-Drawer Lateral Steel Filing Cabinet (Anti-Tilt Interlock)",
    titleZh: "四桶橫式鋼製文件櫃（防傾互鎖設計）",
    category: "Filing & Storage",
    descriptionEn:
      "900 mm wide commercial lateral filing cabinet with ball-bearing full-extension slides and anti-tilt safety interlock.",
    descriptionZh:
      "900mm 闊橫式四抽鋼製檔案櫃，配重型滾珠全展路軌及單開防傾倒安全鎖。",
    lengthMm: 900,
    widthMm: 450,
    heightMm: 1320,
    materials: ["Cold-Rolled Steel", "Epoxy Powder Coat"],
    colors: ["Light Grey", "Matte Black", "White"],
    unit: "no.",
    unitPriceCents: 215000,
    status: "ACTIVE",
  },
  {
    sku: "EX-STG-TMB-1800",
    slug: "full-height-tambour-door-cabinet-1800",
    titleEn: "Full-Height Steel Tambour Door Storage Cabinet (4 Shelves)",
    titleZh: "全高捲門鋼製儲物文件櫃（配四層可調層板）",
    category: "Filing & Storage",
    descriptionEn:
      "Space-saving PVC tambour sliding-door steel cabinet requiring zero front door swing clearance—ideal for tight Hong Kong corridors.",
    descriptionZh:
      "省位塑膠捲門全高鋼櫃，開門不佔用通道空間，特別適合香港寫字樓走廊及檔案室。",
    lengthMm: 900,
    widthMm: 450,
    heightMm: 1850,
    materials: ["Cold-Rolled Steel", "Fire-Retardant PVC Tambour"],
    colors: ["Off-White", "Charcoal Black"],
    unit: "no.",
    unitPriceCents: 248000,
    status: "ACTIVE",
  },
  {
    sku: "EX-STG-GLS-1850",
    slug: "full-height-glass-swing-door-cabinet",
    titleEn: "Full-Height Glass Swing-Door Steel Display & File Cabinet",
    titleZh: "全高對開玻璃掩門鋼製文件櫃",
    category: "Filing & Storage",
    descriptionEn:
      "2-door steel office bookcase with clear tempered glass upper doors and adjustable heavy-duty shelves (40 kg load per shelf).",
    descriptionZh:
      "上下全玻璃對開掩門鋼製文件櫃，內附 4 塊可調式高承重鋼層板（每層承重 40kg）。",
    lengthMm: 900,
    widthMm: 400,
    heightMm: 1850,
    materials: ["Cold-Rolled Steel", "Tempered Glass"],
    colors: ["Light Grey", "Matte White"],
    unit: "no.",
    unitPriceCents: 168000,
    status: "ACTIVE",
  },
  {
    sku: "EX-STG-LCK-6DR",
    slug: "6-compartment-staff-steel-locker",
    titleEn: "6-Door Staff Personal Locker Cabinet (Ventilated & Lockable)",
    titleZh: "六門員工個人儲物鋼櫃（配透氣孔及掛鎖／鑰匙鎖）",
    category: "Filing & Storage",
    descriptionEn:
      "3-column x 2-tier 6-door staff locker with louvered air vents, name card holders, and individual key or padlock hasp.",
    descriptionZh:
      "六門員工更衣／儲物鋼櫃，附通風百葉孔、名牌卡槽及獨立鎖扣，適合企業、診所及學校。",
    lengthMm: 900,
    widthMm: 450,
    heightMm: 1850,
    materials: ["Cold-Rolled Steel"],
    colors: ["Light Grey", "Matte Black / Orange Door"],
    unit: "no.",
    unitPriceCents: 178000,
    status: "ACTIVE",
  },
  {
    sku: "EX-STG-WOD-1200",
    slug: "low-melamine-credenza-sliding-cabinet",
    titleEn: "Low Melamine Office Credenza with Sliding Doors",
    titleZh: "矮身防火板木紋趟門儲物櫃",
    category: "Filing & Storage",
    descriptionEn:
      "1200 mm low credenza side cabinet doubling as printer stand and workspace divider.",
    descriptionZh:
      "1200mm 矮身防火板趟門文件櫃，檯面可放置打印機或作為部門空間分隔。",
    lengthMm: 1200,
    widthMm: 400,
    heightMm: 800,
    materials: ["E1 Melamine", "Aluminium Track"],
    colors: ["Walnut / Black", "Natural Oak / White"],
    unit: "no.",
    unitPriceCents: 189000,
    status: "ACTIVE",
  },

  // 5. Conference & Meeting (5)
  {
    sku: "EX-CNF-TBL-3200",
    slug: "boardroom-conference-table-3200",
    titleEn: "10-Person Boardroom Conference Table with Dual Power Boxes",
    titleZh: "十人大型董事會議檯（內置雙電源及網絡出線盒）",
    category: "Conference & Meeting",
    descriptionEn:
      "Architectural 3.2-meter boardroom table accommodating 10–12 seats, complete with dual recessed power/HDMI/LAN flip boxes and hollow cable pedestals.",
    descriptionZh:
      "3.2 米長十至十二人大型會議檯，配備兩組隱藏式電源/HDMI/網絡翻蓋插座及中空走線檯腳。",
    lengthMm: 3200,
    widthMm: 1200,
    heightMm: 750,
    materials: ["High-Pressure Laminate", "Powder-Coated Steel"],
    colors: ["Walnut / Matte Black", "White Oak / Black"],
    unit: "set",
    unitPriceCents: 890000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CNF-TBL-2400",
    slug: "8-person-meeting-table-2400",
    titleEn: "8-Person Modern Meeting Table with Recessed Cable Box",
    titleZh: "八人商務會議檯（連中央翻蓋出線盒）",
    category: "Conference & Meeting",
    descriptionEn:
      "2400 x 1200 mm rectangular meeting table with chamfered edges and central aluminium cable management box.",
    descriptionZh:
      "2400 x 1200mm 八人標準會議檯，斜邊封邊設計配中央鋁合金雙向走線盒。",
    lengthMm: 2400,
    widthMm: 1200,
    heightMm: 750,
    materials: ["E1 Melamine", "Powder-Coated Steel"],
    colors: ["Pure White / Black", "Smoked Walnut / Black"],
    unit: "set",
    unitPriceCents: 540000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CNF-RND-1200",
    slug: "round-discussion-table-1200",
    titleEn: "1200 mm Round Discussion & Huddle Table (4-Person)",
    titleZh: "1200mm 圓形四人小組討論檯",
    category: "Conference & Meeting",
    descriptionEn:
      "Compact round discussion table on a stable cross steel base for small meeting rooms and manager offices.",
    descriptionZh:
      "1200mm 直徑四人圓形洽談檯，配穩固十字鋼腳，適合小型會議室及主管房。",
    lengthMm: 1200,
    widthMm: 1200,
    heightMm: 750,
    materials: ["Melamine", "Steel Cross Base"],
    colors: ["White", "Natural Oak", "Walnut"],
    unit: "no.",
    unitPriceCents: 165000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CNF-FLD-1500",
    slug: "mobile-flip-top-training-table-1500",
    titleEn: "Mobile Flip-Top Nesting Training Table with Lockable Casters",
    titleZh: "可摺疊帶鎖滑輪培訓會議檯",
    category: "Conference & Meeting",
    descriptionEn:
      "Modular flip-top training table with modesty panel and lockable PU casters for rapid classroom or seminar reconfiguration.",
    descriptionZh:
      "一鍵翻轉摺疊培訓檯，附前擋板及可鎖靜音萬向輪，方便培訓室靈活拼合與收納。",
    lengthMm: 1500,
    widthMm: 600,
    heightMm: 750,
    materials: ["Melamine", "Die-Cast Aluminium Legs", "PU Casters"],
    colors: ["Pure White / Black", "Light Grey"],
    unit: "no.",
    unitPriceCents: 198000,
    status: "ACTIVE",
  },
  {
    sku: "EX-CNF-HI-2000",
    slug: "high-standing-collaboration-bar-table-2000",
    titleEn: "Standing-Height Collaboration & Pantry Bar Table",
    titleZh: "高身站立式協作／茶水間長檯",
    category: "Conference & Meeting",
    descriptionEn:
      "1050 mm bar-height collaborative table with steel footrest bar for quick stand-up huddles and breakout zones.",
    descriptionZh:
      "1050mm 高站立協作及茶水區長檯，底部設有鋼製踏腳橫桿，適合短會及休閒交流區。",
    lengthMm: 2000,
    widthMm: 750,
    heightMm: 1050,
    materials: ["High-Pressure Laminate", "Steel"],
    colors: ["Oak / Matte Black"],
    unit: "set",
    unitPriceCents: 420000,
    status: "ACTIVE",
  },

  // 6. Reception & Lounge (5)
  {
    sku: "EX-RCP-CNT-2400",
    slug: "custom-laminate-reception-counter-2400",
    titleEn: "Custom Laminated Office Reception Counter (LED Under-Glow)",
    titleZh: "訂造寫字樓接待處服務台（配暖白燈帶）",
    category: "Reception & Lounge",
    descriptionEn:
      "Bespoke 2.4 m commercial reception desk with stone-look top counter, concealed LED toe-kick lighting, and dual lockable storage pedestals.",
    descriptionZh:
      "2.4 米訂造商業接待處服務台，配仿石面接待台面、隱藏 LED 燈帶及雙邊儲物櫃。",
    lengthMm: 2400,
    widthMm: 750,
    heightMm: 1050,
    materials: ["Fire-Rated Laminate", "Solid Surface Top", "LED Strip"],
    colors: ["Matte Black / Warm Walnut"],
    unit: "set",
    unitPriceCents: 1250000,
    status: "DRAFT",
  },
  {
    sku: "EX-RCP-CNT-1800",
    slug: "compact-modern-reception-desk-1800",
    titleEn: "1800 mm Compact Modern Reception Desk",
    titleZh: "1800mm 簡約現代寫字樓接待台",
    category: "Reception & Lounge",
    descriptionEn:
      "Clean-lined 1.8 m reception counter tailored for SME Hong Kong lobbies with internal worktop and keyboard tray.",
    descriptionZh:
      "1.8 米簡約接待台，專為香港中小型寫字樓大堂設計，內部設有寬敞工作面及走線孔。",
    lengthMm: 1800,
    widthMm: 700,
    heightMm: 1050,
    materials: ["E1 Melamine", "Brushed Stainless Kickplate"],
    colors: ["White / Oak", "Charcoal / Orange Strip"],
    unit: "set",
    unitPriceCents: 680000,
    status: "ACTIVE",
  },
  {
    sku: "EX-LNG-SOFA-3S",
    slug: "commercial-3-seater-lobby-sofa",
    titleEn: "Commercial 3-Seater Reception & Lounge Sofa",
    titleZh: "商用三人接待大堂沙發",
    category: "Reception & Lounge",
    descriptionEn:
      "Tailored commercial-grade 3-seater sofa with fire-retardant fabric or PU upholstery and matte black steel sled legs.",
    descriptionZh:
      "商用三人接待沙發，採用防火耐磨布料或仿皮配黑色鋼腳，適合大堂等候區。",
    lengthMm: 1950,
    widthMm: 780,
    heightMm: 760,
    materials: ["Commercial Fabric / PU", "High-Resilience Foam", "Steel Legs"],
    colors: ["Charcoal", "Burnt Orange", "Navy"],
    unit: "no.",
    unitPriceCents: 480000,
    status: "ACTIVE",
  },
  {
    sku: "EX-LNG-ARM-1S",
    slug: "modern-lounge-single-armchair",
    titleEn: "Modern Upholstered Single Lounge Armchair",
    titleZh: "現代商務單人休閒扶手沙發椅",
    category: "Reception & Lounge",
    descriptionEn:
      "Accent single lounge armchair for reception lobbies, executive offices, and informal meeting corners.",
    descriptionZh:
      "現代簡約單人休閒沙發椅，適合接待區、主管會客角及休息室擺設。",
    lengthMm: 760,
    widthMm: 750,
    heightMm: 770,
    materials: ["Velvet / Wool-Blend Fabric", "Powder-Coated Steel"],
    colors: ["Terracotta Orange", "Graphite Black"],
    unit: "no.",
    unitPriceCents: 228000,
    status: "ACTIVE",
  },
  {
    sku: "EX-LNG-COF-1200",
    slug: "tempered-glass-reception-coffee-table",
    titleEn: "1200 mm Commercial Lobby Coffee Table",
    titleZh: "1200mm 接待區商務茶几",
    category: "Reception & Lounge",
    descriptionEn:
      "Low rectangular coffee table with smoked tempered glass top and matte black steel frame.",
    descriptionZh:
      "長方形商務接待茶几，配茶色鋼化玻璃檯面及黑色烤漆鋼架。",
    lengthMm: 1200,
    widthMm: 600,
    heightMm: 430,
    materials: ["Tempered Glass", "Steel Frame"],
    colors: ["Smoked Glass / Matte Black"],
    unit: "no.",
    unitPriceCents: 138000,
    status: "ACTIVE",
  },

  // 7. Accessories & Acoustic (4)
  {
    sku: "EX-ACC-POD-1P",
    slug: "acoustic-solo-office-phone-booth",
    titleEn: "Acoustic 1-Person Office Phone & Video Call Booth",
    titleZh: "單人隔音電話及視像會議艙（連靜音換氣及插座）",
    category: "Accessories & Acoustic",
    descriptionEn:
      "Freestanding soundproof office pod equipped with silent ventilation fans, LED task lighting, USB-C/13A power socket, and acoustic felt interior.",
    descriptionZh:
      "獨立式單人隔音電話艙，內置低噪換氣扇、LED 照明、13A 及 USB-C 電源插座與高吸音內襯。",
    lengthMm: 1000,
    widthMm: 1000,
    heightMm: 2250,
    materials: ["Acoustic PET Felt", "Laminated Glass", "Steel Shell"],
    colors: ["Matte Black / Orange Interior", "White / Grey"],
    unit: "set",
    unitPriceCents: 2480000,
    status: "ACTIVE",
  },
  {
    sku: "EX-ACC-MON-DUAL",
    slug: "dual-gas-spring-monitor-arm",
    titleEn: "Dual Gas-Spring Ergonomic Monitor Arm (17\"–32\")",
    titleZh: "雙屏氣壓彈簧顯示器支架（適用 17\"–32\" 螢幕）",
    category: "Accessories & Acoustic",
    descriptionEn:
      "Heavy-duty aluminium dual monitor arm supporting VESA 75x75/100x100 displays up to 9 kg per arm with integrated cable clips.",
    descriptionZh:
      "重型鋁合金雙螢幕氣壓支架，每臂承重最高 9kg，支援 VESA 孔位並附整線夾。",
    lengthMm: 520,
    widthMm: 120,
    heightMm: 450,
    materials: ["Die-Cast Aluminium", "Steel Clamp"],
    colors: ["Matte Black", "Silver"],
    unit: "set",
    unitPriceCents: 62000,
    status: "ACTIVE",
  },
  {
    sku: "EX-ACC-CPU-TRK",
    slug: "under-desk-cpu-holder-and-cable-tray",
    titleEn: "Under-Desk Steel Cable Management Tray & CPU Holder Bundle",
    titleZh: "檯底鋼製電線收納槽及主機掛架套裝",
    category: "Accessories & Acoustic",
    descriptionEn:
      "Powder-coated steel under-desk cable spine tray paired with an adjustable swivel CPU mount.",
    descriptionZh:
      "烤漆鋼製檯底走線槽配可調式電腦主機懸掛架，保持寫字檯地面整潔。",
    lengthMm: 600,
    widthMm: 140,
    heightMm: 480,
    materials: ["Cold-Rolled Steel"],
    colors: ["Matte Black", "White"],
    unit: "set",
    unitPriceCents: 38000,
    status: "ACTIVE",
  },
  {
    sku: "EX-ACC-WHT-1800",
    slug: "mobile-double-sided-magnetic-glass-whiteboard",
    titleEn: "Mobile Double-Sided Magnetic Glass Whiteboard (1800 x 1200 mm)",
    titleZh: "雙面移動式磁性鋼化玻璃白板（1800 x 1200mm）",
    category: "Accessories & Acoustic",
    descriptionEn:
      "360-degree rotating double-sided tempered glass whiteboard on lockable steel caster stand with full-length marker tray.",
    descriptionZh:
      "可鎖滾輪雙面磁性鋼化玻璃白板架，抗刮易擦寫，附全寬筆槽，適合會議及企劃討論。",
    lengthMm: 1800,
    widthMm: 580,
    heightMm: 1920,
    materials: ["Tempered Safety Glass", "Steel Stand"],
    colors: ["Pure White Glass / Black Frame"],
    unit: "no.",
    unitPriceCents: 265000,
    status: "DRAFT",
  },
];

interface DemoCaseSpec {
  slug: string;
  titleEn: string;
  titleZh: string;
  clientName: string;
  locationRegion: "Hong Kong Island" | "Kowloon" | "New Territories";
  locationDistrict: string;
  summaryEn: string;
  summaryZh: string;
  isPublished: boolean;
  productSkus: string[];
}

// 8 published HK case studies across HK Island, Kowloon, and New Territories
const DEMO_CASES: DemoCaseSpec[] = [
  {
    slug: "hung-hom-university-academic-office-partitions",
    titleEn: "Academic Department Partition Retrofit — Hung Hom Campus",
    titleZh: "紅磡大學學術部門 40mm 屏風間牆翻新工程",
    clientName: "Sample University Client (Hung Hom Campus)",
    locationRegion: "Kowloon",
    locationDistrict: "Hung Hom / To Kwa Wan",
    summaryEn:
      "Supplied and wall-mounted 40 mm modular clear/frosted glass and light-blue fabric office partitions for Room PQ 719, optimizing acoustic separation while maintaining natural corridor daylight.",
    summaryZh:
      "為紅磡校區辦公室提供及安裝 40mm 鋁合金清玻璃與磨砂玻璃組合屏風，配合淺藍色吸音布面及牆身固定工程，兼顧私隱與採光。",
    isPublished: true,
    productSkus: ["EX-PNL-40-1000X1800", "EX-PNL-40-1000X1500", "EX-STG-PED-3DR"],
  },
  {
    slug: "kwun-tong-fintech-hq-workstations",
    titleEn: "24-Seat Open-Plan Workstation Fit-Out — Kwun Tong",
    titleZh: "觀塘金融科技總部 24 人開放式工作檯組及人體工學椅工程",
    clientName: "Harbourview FinTech Holdings Ltd.",
    locationRegion: "Kowloon",
    locationDistrict: "Kwun Tong / Kowloon Bay",
    summaryEn:
      "Turnkey workspace furniture supply for a growing Kowloon East office: twelve 2-person modular benching clusters, 24 breathable mesh task chairs, and lockable steel under-desk pedestals delivered and installed within 21 days.",
    summaryZh:
      "為觀塘東九龍寫字樓提供一站式辦公家俬配置，包括 12 組雙人走線工作檯、24 張人體工學網背辦公椅及可鎖鋼製活動矮櫃，21 日內完成送貨及安裝。",
    isPublished: true,
    productSkus: ["EX-WKS-1500-2P", "EX-CHR-MESH-PRO", "EX-STG-PED-3DR", "EX-ACC-MON-DUAL"],
  },
  {
    slug: "central-law-firm-boardroom-upgrade",
    titleEn: "Partner Suite & Boardroom Upgrade — Central",
    titleZh: "中環律師事務所董事會議室及合夥人辦公室升級工程",
    clientName: "Victoria Chambers & Solicitors",
    locationRegion: "Hong Kong Island",
    locationDistrict: "Central / Sheung Wan / Admiralty",
    summaryEn:
      "Equipped the main client conference room and partner offices in Central with a 3.2 m power-integrated boardroom table, black leather meeting chairs, and walnut L-shaped executive desks.",
    summaryZh:
      "為中環甲級商廈會議室及合夥人房間配置 3.2 米雙出線盒會議檯、黑色仿皮會議椅及胡桃木紋行政 L 型辦公檯。",
    isPublished: true,
    productSkus: ["EX-CNF-TBL-3200", "EX-CHR-CONF-BLK", "EX-WKS-EXEC-1800", "EX-CHR-DIR-LTH"],
  },
  {
    slug: "quarry-bay-logistics-regional-office",
    titleEn: "Regional Logistics HQ Sit-Stand & Acoustic Pod Project — Quarry Bay",
    titleZh: "鰂魚涌區域物流總部電動升降檯及隔音電話艙工程",
    clientName: "Pacific Freight & Maritime Asia Ltd.",
    locationRegion: "Hong Kong Island",
    locationDistrict: "North Point / Quarry Bay / Tai Koo",
    summaryEn:
      "Delivered an agile hybrid office in Taikoo Place featuring electric sit-stand desks, solo acoustic video-call booths, and a 1.8 m modern reception lobby.",
    summaryZh:
      "為太古坊區域總部配置雙摩打電動升降工作檯、單人隔音視像通話艙及 1.8 米現代接待台與候客沙發。",
    isPublished: true,
    productSkus: ["EX-WKS-SIT-1400", "EX-ACC-POD-1P", "EX-RCP-CNT-1800", "EX-LNG-SOFA-3S"],
  },
  {
    slug: "tsim-sha-tsui-creative-agency-studio",
    titleEn: "Creative Studio 120° Pods & Breakout Lounge — Tsim Sha Tsui",
    titleZh: "尖沙咀創意設計公司 120° 協作工作島及休閒交流區",
    clientName: "Studio Neon Hong Kong",
    locationRegion: "Kowloon",
    locationDistrict: "Tsim Sha Tsui",
    summaryEn:
      "Outfitted a 3,200 sq ft Harbour City studio with 120-degree collaborative workstation pods, bar-height huddle tables, and burnt-orange lounge armchairs.",
    summaryZh:
      "為尖沙咀海港城 3,200 呎設計工作室配備 120 度三人協作檯島、高身站立討論檯及橙調商務休閒扶手椅。",
    isPublished: true,
    productSkus: ["EX-WKS-TRN-1400", "EX-CNF-HI-2000", "EX-LNG-ARM-1S", "EX-PNL-DSK-1400X400"],
  },
  {
    slug: "science-park-biotech-lab-and-office",
    titleEn: "R&D Lab & Admin Floor Fit-Out — Hong Kong Science Park",
    titleZh: "香港科學園生物科技研發中心辦公室及實驗室座椅工程",
    clientName: "NovaBio Diagnostics Limited",
    locationRegion: "New Territories",
    locationDistrict: "Sha Tin / Fo Tan / Science Park",
    summaryEn:
      "Supplied 4-person linear team clusters, high-counter drafting stools with chrome footrings, and ventilated 6-door staff lockers for cleanroom transition zones.",
    summaryZh:
      "為科學園研發中心提供四人直線辦公檯島、配電鍍腳踏圈高身實驗室椅及六門通風員工儲物鋼櫃。",
    isPublished: true,
    productSkus: ["EX-WKS-1200-4P", "EX-CHR-DRF-STL", "EX-STG-LCK-6DR", "EX-CHR-MESH-PRO"],
  },
  {
    slug: "wan-chai-accounting-firm-filing-retrofit",
    titleEn: "Audit & Tax Practice High-Density Filing Retrofit — Wan Chai",
    titleZh: "灣仔會計師事務所高密度捲門檔案室及隔音屏風工程",
    clientName: "K.L. Cheung & Co. CPA",
    locationRegion: "Hong Kong Island",
    locationDistrict: "Wan Chai / Causeway Bay",
    summaryEn:
      "Replaced bulky swing cabinets with full-height steel tambour door cabinets and 4-drawer lateral filing units, paired with 60 mm acoustic manager cubicles.",
    summaryZh:
      "為灣仔會計師樓更換全高省位捲門鋼櫃及四抽橫式防傾檔案櫃，並加裝 60mm 加厚隔音主管屏風。",
    isPublished: true,
    productSkus: ["EX-STG-TMB-1800", "EX-STG-LAT-4DR", "EX-PNL-60-900X1800", "EX-PNL-GLS-DOOR-900"],
  },
  {
    slug: "tseung-kwan-o-education-training-centre",
    titleEn: "Corporate Academy Seminar & Training Rooms — Tseung Kwan O",
    titleZh: "將軍澳企業培訓中心摺疊培訓檯椅及會議設施工程",
    clientName: "East Kowloon Continuing Education Hub",
    locationRegion: "New Territories",
    locationDistrict: "Tseung Kwan O",
    summaryEn:
      "Equipped three multi-purpose seminar rooms with mobile flip-top nesting tables, writing-tablet training chairs, and 8-person meeting tables.",
    summaryZh:
      "為將軍澳培訓中心三個多功能課室配置可摺疊滑輪培訓檯、帶寫字板培訓椅及八人會議室套裝。",
    isPublished: true,
    productSkus: ["EX-CNF-FLD-1500", "EX-CHR-TRN-TAB", "EX-CNF-TBL-2400", "EX-CHR-VST-SLD"],
  },
];

async function upsertCaseWithProducts(
  spec: DemoCaseSpec,
  productBySku: Map<string, string>,
): Promise<void> {
  const location = `${spec.locationDistrict}, ${spec.locationRegion}`;
  const productIds = spec.productSkus.map((sku) => {
    const id = productBySku.get(sku);
    if (!id) {
      throw new Error(`Missing seeded product SKU for case "${spec.slug}": ${sku}`);
    }
    return id;
  });

  await prisma.$transaction(async (tx) => {
    const cs = await tx.caseStudy.upsert({
      where: { slug: spec.slug },
      update: {
        titleEn: spec.titleEn,
        titleZh: spec.titleZh,
        clientName: spec.clientName,
        location,
        locationRegion: spec.locationRegion,
        locationDistrict: spec.locationDistrict,
        summaryEn: spec.summaryEn,
        summaryZh: spec.summaryZh,
        isPublished: spec.isPublished,
      },
      create: {
        slug: spec.slug,
        titleEn: spec.titleEn,
        titleZh: spec.titleZh,
        clientName: spec.clientName,
        location,
        locationRegion: spec.locationRegion,
        locationDistrict: spec.locationDistrict,
        summaryEn: spec.summaryEn,
        summaryZh: spec.summaryZh,
        isPublished: spec.isPublished,
      },
    });

    await tx.caseStudyProduct.deleteMany({
      where: { caseStudyId: cs.id },
    });

    if (productIds.length > 0) {
      await tx.caseStudyProduct.createMany({
        data: productIds.map((productId, index) => ({
          caseStudyId: cs.id,
          productId,
          sortOrder: index,
        })),
      });
    }
  });
}

async function main(): Promise<void> {
  // 1. CompanyProfile
  const companyProfile = await prisma.companyProfile.upsert({
    where: { code: DEFAULT_COMPANY_PROFILE.code },
    update: {
      nameEn: DEFAULT_COMPANY_PROFILE.nameEn,
      nameLegalEn: DEFAULT_COMPANY_PROFILE.nameLegalEn,
      nameZh: DEFAULT_COMPANY_PROFILE.nameZh,
      chopTextEn: DEFAULT_COMPANY_PROFILE.chopTextEn,
      phone: DEFAULT_COMPANY_PROFILE.phone,
      addressEn: DEFAULT_COMPANY_PROFILE.addressEn,
      currency: DEFAULT_COMPANY_PROFILE.currency,
      currencyNote: DEFAULT_COMPANY_PROFILE.currencyNote,
      defaultValidityTerms: DEFAULT_COMPANY_PROFILE.defaultValidityTerms,
      defaultDeliveryTerms: DEFAULT_COMPANY_PROFILE.defaultDeliveryTerms,
      defaultPaymentTerms: DEFAULT_COMPANY_PROFILE.defaultPaymentTerms,
      authorizedSignLabel: DEFAULT_COMPANY_PROFILE.authorizedSignLabel,
      customerAcceptLabel: DEFAULT_COMPANY_PROFILE.customerAcceptLabel,
      customerSignLabel: DEFAULT_COMPANY_PROFILE.customerSignLabel,
    },
    create: {
      code: DEFAULT_COMPANY_PROFILE.code,
      nameEn: DEFAULT_COMPANY_PROFILE.nameEn,
      nameLegalEn: DEFAULT_COMPANY_PROFILE.nameLegalEn,
      nameZh: DEFAULT_COMPANY_PROFILE.nameZh,
      chopTextEn: DEFAULT_COMPANY_PROFILE.chopTextEn,
      phone: DEFAULT_COMPANY_PROFILE.phone,
      addressEn: DEFAULT_COMPANY_PROFILE.addressEn,
      currency: DEFAULT_COMPANY_PROFILE.currency,
      currencyNote: DEFAULT_COMPANY_PROFILE.currencyNote,
      defaultValidityTerms: DEFAULT_COMPANY_PROFILE.defaultValidityTerms,
      defaultDeliveryTerms: DEFAULT_COMPANY_PROFILE.defaultDeliveryTerms,
      defaultPaymentTerms: DEFAULT_COMPANY_PROFILE.defaultPaymentTerms,
      authorizedSignLabel: DEFAULT_COMPANY_PROFILE.authorizedSignLabel,
      customerAcceptLabel: DEFAULT_COMPANY_PROFILE.customerAcceptLabel,
      customerSignLabel: DEFAULT_COMPANY_PROFILE.customerSignLabel,
    },
  });

  // 2. Demo Users (Admin & Sales Staff)
  const adminPasswordHash = await bcrypt.hash("Admin1234!", 12);
  const salesPasswordHash = await bcrypt.hash("Sales1234!", 12);

  await prisma.user.upsert({
    where: { email: "admin@excellent.hk" },
    update: {
      name: "Demo Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      email: "admin@excellent.hk",
      name: "Demo Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const salesUser = await prisma.user.upsert({
    where: { email: "sales@excellent.hk" },
    update: {
      name: "Sam Yu",
      passwordHash: salesPasswordHash,
      role: "STAFF",
      isActive: true,
    },
    create: {
      email: "sales@excellent.hk",
      name: "Sam Yu",
      passwordHash: salesPasswordHash,
      role: "STAFF",
      isActive: true,
    },
  });

  // 3. 40 Demo Products across 7 categories
  const productBySku = new Map<string, string>();
  for (const item of DEMO_PRODUCTS) {
    const dimensionsText = buildDimensionsText(item);
    const product = await prisma.product.upsert({
      where: { sku: item.sku },
      update: {
        slug: item.slug,
        titleEn: item.titleEn,
        titleZh: item.titleZh,
        category: item.category,
        descriptionEn: item.descriptionEn,
        descriptionZh: item.descriptionZh,
        dimensionsText,
        lengthMm: item.lengthMm,
        widthMm: item.widthMm,
        heightMm: item.heightMm,
        materials: item.materials,
        colors: item.colors,
        unit: item.unit,
        unitPriceCents: item.unitPriceCents,
        status: item.status,
      },
      create: {
        sku: item.sku,
        slug: item.slug,
        titleEn: item.titleEn,
        titleZh: item.titleZh,
        category: item.category,
        descriptionEn: item.descriptionEn,
        descriptionZh: item.descriptionZh,
        dimensionsText,
        lengthMm: item.lengthMm,
        widthMm: item.widthMm,
        heightMm: item.heightMm,
        materials: item.materials,
        colors: item.colors,
        unit: item.unit,
        unitPriceCents: item.unitPriceCents,
        status: item.status,
      },
    });
    productBySku.set(item.sku, product.id);
  }

  const getProductId = (sku: string): string => {
    const id = productBySku.get(sku);
    if (!id) {
      throw new Error(`Missing seeded product SKU: ${sku}`);
    }
    return id;
  };

  // 4. 8 Published Demo Case Studies
  for (const spec of DEMO_CASES) {
    await upsertCaseWithProducts(spec, productBySku);
  }

  // 5. Document Sequences & Sample Documents (SQ 2026-018611, SQ 2026-018612 -> INV 2026-000001)
  await prisma.documentSequence.upsert({
    where: { docType_year: { docType: "QUOTATION", year: 2026 } },
    update: { lastValue: 18612 },
    create: { docType: "QUOTATION", year: 2026, lastValue: 18612 },
  });

  await prisma.documentSequence.upsert({
    where: { docType_year: { docType: "INVOICE", year: 2026 } },
    update: { lastValue: 1 },
    create: { docType: "INVOICE", year: 2026, lastValue: 1 },
  });

  const companySnapshot = {
    code: companyProfile.code,
    nameEn: companyProfile.nameEn,
    nameLegalEn: companyProfile.nameLegalEn,
    nameZh: companyProfile.nameZh,
    chopTextEn: companyProfile.chopTextEn,
    phone: companyProfile.phone,
    addressEn: companyProfile.addressEn,
    currency: companyProfile.currency,
    currencyNote: companyProfile.currencyNote,
    defaultValidityTerms: companyProfile.defaultValidityTerms,
    defaultDeliveryTerms: companyProfile.defaultDeliveryTerms,
    defaultPaymentTerms: companyProfile.defaultPaymentTerms,
    authorizedSignLabel: companyProfile.authorizedSignLabel,
    customerAcceptLabel: companyProfile.customerAcceptLabel,
    customerSignLabel: companyProfile.customerSignLabel,
  };

  const sq18611Items: DocumentItemInput[] = [
    {
      itemType: "NOTE",
      sortOrder: 0,
      description: "40 mm Thick Office Panel",
    },
    {
      itemType: "PRODUCT",
      sortOrder: 1,
      productId: getProductId("EX-PNL-40-1000X1800"),
      description: "Clear Glass / Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1800 H mm",
      quantity: 1,
      unit: "no.",
      unitPriceCents: 140000,
    },
    {
      itemType: "PRODUCT",
      sortOrder: 2,
      productId: getProductId("EX-PNL-40-1000X1500"),
      description: "Frosted Glass / Fabric / Metal Panel",
      dimensionsText: "Size : 1000 W x 1500 H mm",
      quantity: 5,
      unit: "nos.",
      unitPriceCents: 110000,
    },
    {
      itemType: "NOTE",
      sortOrder: 3,
      description:
        "Frame & Metal Panel Color : White\nFabric Color : Light Blue ( To be confirmed )",
    },
    {
      itemType: "SERVICE",
      sortOrder: 4,
      description: "Supply Labour and Wall Mount Fixer to Fixed the Panel on the Wall",
      quantity: 1,
      unit: "Job.",
      unitPriceCents: 30000,
    },
  ];
  const sq18611Totals = calculateDocumentTotals(sq18611Items, 0);
  const sq18611Number = formatDocumentNumber("QUOTATION", 2026, 18611);

  const sq18612Items: DocumentItemInput[] = [
    {
      itemType: "NOTE",
      sortOrder: 0,
      description: "Kwun Tong Office — 8-Seat Workstation & Seating Package",
    },
    {
      itemType: "PRODUCT",
      sortOrder: 1,
      productId: getProductId("EX-WKS-1500-2P"),
      description: "2-Person Modular Benching Workstation with Cable Raceway",
      dimensionsText: "Size : 1500 L x 1400 W x 750 H mm",
      quantity: 4,
      unit: "sets",
      unitPriceCents: 460000,
    },
    {
      itemType: "PRODUCT",
      sortOrder: 2,
      productId: getProductId("EX-CHR-MESH-PRO"),
      description: "Ergonomic Breathable Mesh Task Chair (Charcoal Black)",
      dimensionsText: "Size : 640 L x 620 W x 1080 H mm",
      quantity: 8,
      unit: "nos.",
      unitPriceCents: 128000,
    },
    {
      itemType: "PRODUCT",
      sortOrder: 3,
      productId: getProductId("EX-STG-PED-3DR"),
      description: "3-Drawer Lockable Steel Mobile Pedestal (Matte Black)",
      dimensionsText: "Size : 400 L x 520 W x 600 H mm",
      quantity: 8,
      unit: "nos.",
      unitPriceCents: 68000,
    },
    {
      itemType: "SERVICE",
      sortOrder: 4,
      description: "Delivery, Unpacking & On-Site Installation at Kwun Tong",
      quantity: 1,
      unit: "Job.",
      unitPriceCents: 180000,
    },
  ];
  const sq18612Totals = calculateDocumentTotals(sq18612Items, 0);
  const sq18612Number = formatDocumentNumber("QUOTATION", 2026, 18612);
  const inv000001Number = formatDocumentNumber("INVOICE", 2026, 1);

  const sq18612Id = await prisma.$transaction(async (tx) => {
    const doc1 = await tx.document.upsert({
      where: { docNumber: sq18611Number },
      update: {
        docType: "QUOTATION",
        status: "SENT",
        issueDate: new Date("2026-11-26T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Sample University Client (Hung Hom Campus)",
        customerAddress: "Room PQ 806, Sample University Campus, Hung Hom, Kowloon.",
        siteAddress: "PQ 719",
        customerAttn: "Ms. Sample Contact",
        customerTel: "2766 0000",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18611Totals.subtotalCents,
        discountCents: sq18611Totals.discountCents,
        totalCents: sq18611Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
      create: {
        docNumber: sq18611Number,
        docType: "QUOTATION",
        status: "SENT",
        issueDate: new Date("2026-11-26T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Sample University Client (Hung Hom Campus)",
        customerAddress: "Room PQ 806, Sample University Campus, Hung Hom, Kowloon.",
        siteAddress: "PQ 719",
        customerAttn: "Ms. Sample Contact",
        customerTel: "2766 0000",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18611Totals.subtotalCents,
        discountCents: sq18611Totals.discountCents,
        totalCents: sq18611Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
    });

    await tx.documentItem.deleteMany({ where: { documentId: doc1.id } });
    await tx.documentItem.createMany({
      data: sq18611Totals.items.map((item) => ({
        documentId: doc1.id,
        productId: item.productId,
        itemType: item.itemType,
        sortOrder: item.sortOrder,
        description: item.description,
        dimensionsText: item.dimensionsText,
        quantity: item.quantity,
        unit: item.unit,
        unitPriceCents: item.unitPriceCents,
        lineTotalCents: item.lineTotalCents,
      })),
    });

    const doc2 = await tx.document.upsert({
      where: { docNumber: sq18612Number },
      update: {
        docType: "QUOTATION",
        status: "CONVERTED",
        issueDate: new Date("2026-12-01T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
      create: {
        docNumber: sq18612Number,
        docType: "QUOTATION",
        status: "CONVERTED",
        issueDate: new Date("2026-12-01T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
    });

    await tx.documentItem.deleteMany({ where: { documentId: doc2.id } });
    await tx.documentItem.createMany({
      data: sq18612Totals.items.map((item) => ({
        documentId: doc2.id,
        productId: item.productId,
        itemType: item.itemType,
        sortOrder: item.sortOrder,
        description: item.description,
        dimensionsText: item.dimensionsText,
        quantity: item.quantity,
        unit: item.unit,
        unitPriceCents: item.unitPriceCents,
        lineTotalCents: item.lineTotalCents,
      })),
    });

    const inv1 = await tx.document.upsert({
      where: { docNumber: inv000001Number },
      update: {
        docType: "INVOICE",
        status: "SENT",
        parentDocId: doc2.id,
        issueDate: new Date("2026-12-05T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
      create: {
        docNumber: inv000001Number,
        docType: "INVOICE",
        status: "SENT",
        parentDocId: doc2.id,
        issueDate: new Date("2026-12-05T00:00:00.000Z"),
        salesRepName: "Sam Yu",
        customerName: "Harbourview FinTech Holdings Ltd.",
        customerAddress: "Unit 1802, One Harbour Square, 181 Hoi Bun Road, Kwun Tong, Kowloon.",
        siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
        customerAttn: "Mr. Kelvin Wong",
        customerTel: "2888 1234",
        customerEmail: "kelvin.wong@harbourview-demo.hk",
        companySnapshotJson: companySnapshot,
        subtotalCents: sq18612Totals.subtotalCents,
        discountCents: sq18612Totals.discountCents,
        totalCents: sq18612Totals.totalCents,
        validityTerms: companyProfile.defaultValidityTerms,
        deliveryTerms: companyProfile.defaultDeliveryTerms,
        paymentTerms: companyProfile.defaultPaymentTerms,
        createdById: salesUser.id,
      },
    });

    await tx.documentItem.deleteMany({ where: { documentId: inv1.id } });
    await tx.documentItem.createMany({
      data: sq18612Totals.items.map((item) => ({
        documentId: inv1.id,
        productId: item.productId,
        itemType: item.itemType,
        sortOrder: item.sortOrder,
        description: item.description,
        dimensionsText: item.dimensionsText,
        quantity: item.quantity,
        unit: item.unit,
        unitPriceCents: item.unitPriceCents,
        lineTotalCents: item.lineTotalCents,
      })),
    });

    return doc2.id;
  });

  // 6. Demo Inquiries
  await prisma.inquiry.upsert({
    where: { id: "demo-inq-001" },
    update: {
      status: "NEW",
      companyName: "Pacific Logistics Asia Ltd.",
      contactName: "Ms. Cherry Lam",
      contactEmail: "cherry.lam@pacificlogistics-demo.hk",
      contactPhone: "2790 8811",
      siteAddress: "Room 1105, Two Harbourfront, Hung Hom",
      message:
        "We are expanding our Hung Hom office and need quotations for 6 sets of 2-person workstations, 12 ergonomic mesh chairs, and 1 boardroom table. Can you arrange site measurement next Tuesday?",
      linkedDocId: null,
    },
    create: {
      id: "demo-inq-001",
      status: "NEW",
      companyName: "Pacific Logistics Asia Ltd.",
      contactName: "Ms. Cherry Lam",
      contactEmail: "cherry.lam@pacificlogistics-demo.hk",
      contactPhone: "2790 8811",
      siteAddress: "Room 1105, Two Harbourfront, Hung Hom",
      message:
        "We are expanding our Hung Hom office and need quotations for 6 sets of 2-person workstations, 12 ergonomic mesh chairs, and 1 boardroom table. Can you arrange site measurement next Tuesday?",
    },
  });

  await prisma.inquiry.upsert({
    where: { id: "demo-inq-002" },
    update: {
      status: "REVIEWED",
      companyName: "St. Jude Secondary School",
      contactName: "Mr. Ho",
      contactPhone: "2345 6789",
      siteAddress: "Staff Room 3/F, Kowloon Bay",
      message:
        "查詢 40mm 屏風翻新報價，大約需要 18 件 1000x1500mm 屏風及老師辦公椅，請致電聯絡安排上門度尺。",
      linkedDocId: null,
    },
    create: {
      id: "demo-inq-002",
      status: "REVIEWED",
      companyName: "St. Jude Secondary School",
      contactName: "Mr. Ho",
      contactPhone: "2345 6789",
      siteAddress: "Staff Room 3/F, Kowloon Bay",
      message:
        "查詢 40mm 屏風翻新報價，大約需要 18 件 1000x1500mm 屏風及老師辦公椅，請致電聯絡安排上門度尺。",
    },
  });

  await prisma.inquiry.upsert({
    where: { id: "demo-inq-003" },
    update: {
      status: "QUOTED",
      companyName: "Harbourview FinTech Holdings Ltd.",
      contactName: "Mr. Kelvin Wong",
      contactEmail: "kelvin.wong@harbourview-demo.hk",
      contactPhone: "2888 1234",
      siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
      message:
        "Request formal quotation for 8-seat workstation cluster, ergonomic mesh chairs, and steel mobile pedestals.",
      linkedDocId: sq18612Id,
    },
    create: {
      id: "demo-inq-003",
      status: "QUOTED",
      companyName: "Harbourview FinTech Holdings Ltd.",
      contactName: "Mr. Kelvin Wong",
      contactEmail: "kelvin.wong@harbourview-demo.hk",
      contactPhone: "2888 1234",
      siteAddress: "Unit 1802, One Harbour Square, Kwun Tong",
      message:
        "Request formal quotation for 8-seat workstation cluster, ergonomic mesh chairs, and steel mobile pedestals.",
      linkedDocId: sq18612Id,
    },
  });

  const [users, products, caseStudies, documents, inquiries] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.caseStudy.count(),
    prisma.document.count(),
    prisma.inquiry.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        seededProductsInScript: DEMO_PRODUCTS.length,
        seededCasesInScript: DEMO_CASES.length,
        demoCredentials: [
          { email: "admin@excellent.hk", password: "Admin1234!", role: "ADMIN" },
          { email: "sales@excellent.hk", password: "Sales1234!", role: "STAFF" },
        ],
        sampleDocuments: [
          { docNumber: sq18611Number, total: formatHkdFromCents(sq18611Totals.totalCents) },
          { docNumber: sq18612Number, total: formatHkdFromCents(sq18612Totals.totalCents) },
          { docNumber: inv000001Number, total: formatHkdFromCents(sq18612Totals.totalCents) },
        ],
        counts: { users, products, caseStudies, documents, inquiries },
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error("Demo seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
