import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PRODUCT_STATUS_VALUES } from "@repo/shared";

export class CreateProductDto {
  @ApiProperty({ example: "EX-PNL-40-1000X1800" })
  sku!: string;

  @ApiPropertyOptional({ example: "40mm-office-panel-1000x1800" })
  slug?: string;

  @ApiProperty({ example: "40 mm Thick Office Panel" })
  titleEn!: string;

  @ApiPropertyOptional({ nullable: true, example: "40毫米厚辦公室屏風" })
  titleZh?: string | null;

  @ApiProperty({ example: "Office Partitions" })
  category!: string;

  @ApiPropertyOptional({ nullable: true, example: "Clear Glass / Frosted Glass / Fabric / Metal Panel" })
  descriptionEn?: string | null;

  @ApiPropertyOptional({ nullable: true })
  descriptionZh?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "Size : 1000 W x 1800 H mm" })
  dimensionsText?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 750 })
  heightMm?: number | null;

  @ApiPropertyOptional({ nullable: true, example: 1500 })
  lengthMm?: number | null;

  @ApiPropertyOptional({ nullable: true, example: 800 })
  widthMm?: number | null;

  @ApiPropertyOptional({ type: [String], example: ["Clear Glass", "Fabric", "Metal"] })
  materials?: string[];

  @ApiPropertyOptional({ type: [String], example: ["White", "Light Blue"] })
  colors?: string[];

  @ApiPropertyOptional({ default: "no.", example: "no." })
  unit?: string;

  @ApiProperty({ example: 140000, description: "Integer HKD cents" })
  unitPriceCents!: number;

  @ApiPropertyOptional({ enum: PRODUCT_STATUS_VALUES, default: "DRAFT" })
  status?: (typeof PRODUCT_STATUS_VALUES)[number];
}

export class UpdateProductDto {
  @ApiPropertyOptional()
  sku?: string;

  @ApiPropertyOptional()
  slug?: string;

  @ApiPropertyOptional()
  titleEn?: string;

  @ApiPropertyOptional({ nullable: true })
  titleZh?: string | null;

  @ApiPropertyOptional()
  category?: string;

  @ApiPropertyOptional({ nullable: true })
  descriptionEn?: string | null;

  @ApiPropertyOptional({ nullable: true })
  descriptionZh?: string | null;

  @ApiPropertyOptional({ nullable: true })
  dimensionsText?: string | null;

  @ApiPropertyOptional({ nullable: true })
  heightMm?: number | null;

  @ApiPropertyOptional({ nullable: true })
  lengthMm?: number | null;

  @ApiPropertyOptional({ nullable: true })
  widthMm?: number | null;

  @ApiPropertyOptional({ nullable: true })
  coverImageKey?: string | null;

  @ApiPropertyOptional({ type: [String] })
  materials?: string[];

  @ApiPropertyOptional({ type: [String] })
  colors?: string[];

  @ApiPropertyOptional()
  unit?: string;

  @ApiPropertyOptional()
  unitPriceCents?: number;

  @ApiPropertyOptional({ enum: PRODUCT_STATUS_VALUES })
  status?: (typeof PRODUCT_STATUS_VALUES)[number];
}

export class DeleteProductImageDto {
  @ApiProperty({ example: "products/clx123/uuid.jpg" })
  key!: string;
}

export class SetProductCoverImageDto {
  @ApiProperty({ example: "products/clx123/uuid.jpg" })
  key!: string;
}
