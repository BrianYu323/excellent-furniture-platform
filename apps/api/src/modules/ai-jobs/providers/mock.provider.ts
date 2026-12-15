import type { AiProductDraftOutput, AiRfqDraftOutput } from "@repo/shared";
import type {
  AiAudioPart,
  AiGenerateJsonInput,
  AiProvider,
} from "./ai-provider.interface";

const MOCK_PRODUCT_DRAFT: AiProductDraftOutput = {
  titleEn: "Ergonomic High-Back Mesh Office Chair",
  titleZh: "人體工學高背網布辦公椅",
  category: "Office Chairs",
  descriptionEn:
    "Breathable black mesh backrest with moulded foam fabric seat, adjustable lumbar support, and height-adjustable armrests on a five-star nylon base.",
  descriptionZh:
    "透氣黑色網布椅背配定型海綿布面座墊、可調腰靠、可升降扶手及五星尼龍椅腳。",
  dimensionsText: "650W x 620D x 1160-1260H mm",
  materials: ["Mesh", "Fabric", "Moulded Foam", "Nylon"],
  colors: ["Black"],
  suggestedUnit: "no.",
  suggestedSkuPrefix: "CHR",
  tags: ["ergonomic", "mesh", "office-chair"],
  confidence: 0.92,
  missingDetails: ["Seat pan depth", "BIFMA or fire-retardant certification"],
};

const MOCK_RFQ_DRAFT: AiRfqDraftOutput = {
  customerName: "Sample Commercial Holdings Ltd.",
  customerAddress: "Unit 1205, 12/F, Sample Tower, Kwun Tong, Kowloon",
  siteAddress: "Unit 1205, 12/F, Sample Tower, Kwun Tong, Kowloon",
  customerAttn: "Ms. Chan",
  customerTel: "2345 6789",
  customerEmail: "procurement@example.com",
  salesRepName: null,
  requestedDeliveryNote: "Target delivery within 3 weeks after order confirmation",
  items: [
    {
      itemType: "PRODUCT",
      description: "L-Shaped Executive Desk with Cable Management Tray",
      dimensionsText: "1600W x 1400D x 750H mm",
      quantity: 4,
      unit: "no.",
      suggestedProductSku: null,
      confidence: 0.9,
      notes: "Confirm left/right return orientation",
    },
    {
      itemType: "PRODUCT",
      description: "High-Back Ergonomic Mesh Task Chair",
      dimensionsText: null,
      quantity: 4,
      unit: "no.",
      suggestedProductSku: null,
      confidence: 0.88,
      notes: null,
    },
    {
      itemType: "SERVICE",
      description: "On-site delivery and assembly during office hours",
      dimensionsText: null,
      quantity: 1,
      unit: "Job.",
      suggestedProductSku: null,
      confidence: 0.85,
      notes: "Verify building loading bay access",
    },
  ],
  clarificationQuestions: [
    "Please confirm preferred laminate finish and left/right return side for the L-shaped desks.",
    "Please confirm whether freight elevator booking is available at the site address.",
  ],
  summary:
    "Mock RFQ parse for 4 L-shaped executive desks, 4 ergonomic mesh task chairs, and delivery/assembly.",
  confidence: 0.89,
};

/**
 * Deterministic mock AI provider used only when AI_MODE=mock explicitly.
 * Never outputs prices, totals, or document numbers.
 */
export class MockProvider implements AiProvider {
  readonly providerName = "mock";

  getModelForMedia(_hasImages: boolean): string {
    return "mock-deterministic-v1";
  }

  async generateJson(input: AiGenerateJsonInput): Promise<{ rawText: string }> {
    const combined = `${input.system}\n${input.prompt}`.toLowerCase();
    const isRfq =
      combined.includes("rfq") || combined.includes("clarificationquestions");

    const payload = isRfq ? MOCK_RFQ_DRAFT : MOCK_PRODUCT_DRAFT;
    return {
      rawText: JSON.stringify(payload),
    };
  }

  async transcribe(_audio: AiAudioPart): Promise<string> {
    return "High-back ergonomic mesh office chair in black, 650W x 620D x 1160H mm, adjustable armrests.";
  }
}
