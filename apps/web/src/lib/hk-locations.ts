export interface HkDistrictOption {
  value: string;
  labelZh: string;
  labelEn: string;
}

export interface HkRegionOption {
  value: "Hong Kong Island" | "Kowloon" | "New Territories";
  labelZh: string;
  labelEn: string;
  districts: HkDistrictOption[];
}

export const HK_REGIONS: HkRegionOption[] = [
  {
    value: "Hong Kong Island",
    labelZh: "香港島",
    labelEn: "Hong Kong Island",
    districts: [
      {
        value: "Central / Sheung Wan / Admiralty",
        labelZh: "中環 / 上環 / 金鐘",
        labelEn: "Central / Sheung Wan / Admiralty",
      },
      {
        value: "Wan Chai / Causeway Bay",
        labelZh: "灣仔 / 銅鑼灣",
        labelEn: "Wan Chai / Causeway Bay",
      },
      {
        value: "North Point / Quarry Bay / Tai Koo",
        labelZh: "北角 / 鰂魚涌 / 太古",
        labelEn: "North Point / Quarry Bay / Tai Koo",
      },
      {
        value: "Chai Wan / Shau Kei Wan",
        labelZh: "柴灣 / 筲箕灣",
        labelEn: "Chai Wan / Shau Kei Wan",
      },
      {
        value: "Aberdeen / Wong Chuk Hang",
        labelZh: "香港仔 / 黃竹坑",
        labelEn: "Aberdeen / Wong Chuk Hang",
      },
    ],
  },
  {
    value: "Kowloon",
    labelZh: "九龍",
    labelEn: "Kowloon",
    districts: [
      {
        value: "Tsim Sha Tsui",
        labelZh: "尖沙咀",
        labelEn: "Tsim Sha Tsui",
      },
      {
        value: "Mong Kok / Yau Ma Tei",
        labelZh: "旺角 / 油麻地",
        labelEn: "Mong Kok / Yau Ma Tei",
      },
      {
        value: "Cheung Sha Wan / Lai Chi Kok",
        labelZh: "長沙灣 / 荔枝角",
        labelEn: "Cheung Sha Wan / Lai Chi Kok",
      },
      {
        value: "Hung Hom / To Kwa Wan",
        labelZh: "紅磡 / 土瓜灣",
        labelEn: "Hung Hom / To Kwa Wan",
      },
      {
        value: "San Po Kong / Wong Tai Sin",
        labelZh: "新蒲崗 / 黃大仙",
        labelEn: "San Po Kong / Wong Tai Sin",
      },
      {
        value: "Kwun Tong / Kowloon Bay",
        labelZh: "觀塘 / 九龍灣",
        labelEn: "Kwun Tong / Kowloon Bay",
      },
    ],
  },
  {
    value: "New Territories",
    labelZh: "新界",
    labelEn: "New Territories",
    districts: [
      {
        value: "Kwai Chung / Tsing Yi",
        labelZh: "葵涌 / 青衣",
        labelEn: "Kwai Chung / Tsing Yi",
      },
      {
        value: "Tsuen Wan",
        labelZh: "荃灣",
        labelEn: "Tsuen Wan",
      },
      {
        value: "Tuen Mun",
        labelZh: "屯門",
        labelEn: "Tuen Mun",
      },
      {
        value: "Yuen Long",
        labelZh: "元朗",
        labelEn: "Yuen Long",
      },
      {
        value: "Sha Tin / Fo Tan / Science Park",
        labelZh: "沙田 / 火炭 / 科學園",
        labelEn: "Sha Tin / Fo Tan / Science Park",
      },
      {
        value: "Tai Po",
        labelZh: "大埔",
        labelEn: "Tai Po",
      },
      {
        value: "Sheung Shui / Fanling",
        labelZh: "上水 / 粉嶺",
        labelEn: "Sheung Shui / Fanling",
      },
      {
        value: "Tseung Kwan O",
        labelZh: "將軍澳",
        labelEn: "Tseung Kwan O",
      },
      {
        value: "Tung Chung / Islands",
        labelZh: "東涌 / 離島",
        labelEn: "Tung Chung / Islands",
      },
    ],
  },
];

export function formatHkLocation(
  region?: string | null,
  district?: string | null,
): string | null {
  const r = region?.trim();
  const d = district?.trim();
  if (d && r) return `${d}, ${r}`;
  return d || r || null;
}
