import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  DOC_STATUS_VALUES,
  DOC_TYPE_VALUES,
  LINE_ITEM_TYPE_VALUES,
} from "@repo/shared";

export class DocumentItemDto {
  @ApiProperty({ enum: LINE_ITEM_TYPE_VALUES })
  itemType!: (typeof LINE_ITEM_TYPE_VALUES)[number];

  @ApiProperty({ example: 0 })
  sortOrder!: number;

  @ApiPropertyOptional({ nullable: true })
  productId?: string | null;

  @ApiProperty({ example: "Clear Glass / Frosted Glass / Fabric / Metal Panel" })
  description!: string;

  @ApiPropertyOptional({ nullable: true, example: "Size : 1000 W x 1800 H mm" })
  dimensionsText?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 1 })
  quantity?: number | null;

  @ApiPropertyOptional({ nullable: true, example: "no." })
  unit?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 140000 })
  unitPriceCents?: number | null;
}

export class CreateDocumentDto {
  @ApiProperty({ enum: DOC_TYPE_VALUES })
  docType!: (typeof DOC_TYPE_VALUES)[number];

  @ApiPropertyOptional({ nullable: true })
  parentDocId?: string | null;

  @ApiPropertyOptional({ type: String, format: "date-time" })
  issueDate?: Date;

  @ApiProperty({ example: "Sam Yu" })
  salesRepName!: string;

  @ApiProperty({ example: "The Hong Kong Polytechnic University" })
  customerName!: string;

  @ApiProperty({ example: "PQ 806, HK Poly U, Hung Hom, Kowloon." })
  customerAddress!: string;

  @ApiPropertyOptional({ nullable: true, example: "PQ 719" })
  siteAddress?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "Ms. Janet Leung" })
  customerAttn?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "2766 4239" })
  customerTel?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "janet@example.edu.hk" })
  customerEmail?: string | null;

  @ApiPropertyOptional({ default: 0, example: 0 })
  discountCents?: number;

  @ApiPropertyOptional()
  validityTerms?: string;

  @ApiPropertyOptional()
  deliveryTerms?: string;

  @ApiPropertyOptional()
  paymentTerms?: string;

  @ApiPropertyOptional({ nullable: true })
  notes?: string | null;

  @ApiProperty({ type: [DocumentItemDto] })
  items!: DocumentItemDto[];
}

export class UpdateDocumentDto {
  @ApiPropertyOptional({ type: String, format: "date-time" })
  issueDate?: Date;

  @ApiPropertyOptional()
  salesRepName?: string;

  @ApiPropertyOptional()
  customerName?: string;

  @ApiPropertyOptional()
  customerAddress?: string;

  @ApiPropertyOptional({ nullable: true })
  siteAddress?: string | null;

  @ApiPropertyOptional({ nullable: true })
  customerAttn?: string | null;

  @ApiPropertyOptional({ nullable: true })
  customerTel?: string | null;

  @ApiPropertyOptional({ nullable: true })
  customerEmail?: string | null;

  @ApiPropertyOptional()
  discountCents?: number;

  @ApiPropertyOptional()
  validityTerms?: string;

  @ApiPropertyOptional()
  deliveryTerms?: string;

  @ApiPropertyOptional()
  paymentTerms?: string;

  @ApiPropertyOptional({ nullable: true })
  notes?: string | null;

  @ApiPropertyOptional({ type: [DocumentItemDto] })
  items?: DocumentItemDto[];
}

export class UpdateDocumentStatusDto {
  @ApiProperty({ enum: DOC_STATUS_VALUES })
  status!: (typeof DOC_STATUS_VALUES)[number];
}
