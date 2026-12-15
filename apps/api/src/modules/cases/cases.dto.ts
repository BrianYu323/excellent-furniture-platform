import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateCaseDto {
  @ApiPropertyOptional({ example: "polyu-hung-hom-partition-fitout" })
  slug?: string;

  @ApiProperty({ example: "PolyU Hung Hom Campus Acoustic Partition Upgrade" })
  titleEn!: string;

  @ApiPropertyOptional({ nullable: true, example: "香港理工大學紅磡校園辦公室屏風工程" })
  titleZh?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "The Hong Kong Polytechnic University" })
  clientName?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "Hung Hom, Kowloon" })
  location?: string | null;

  @ApiProperty({ example: "Supplied and installed 40 mm acoustic glass and fabric office partitions." })
  summaryEn!: string;

  @ApiPropertyOptional({ nullable: true })
  summaryZh?: string | null;

  @ApiPropertyOptional({ nullable: true, type: String, format: "date-time" })
  completedAt?: Date | null;

  @ApiPropertyOptional({ default: false })
  isPublished?: boolean;

  @ApiPropertyOptional({ type: [String], description: "Ordered list of linked Product IDs" })
  productIds?: string[];
}

export class UpdateCaseDto {
  @ApiPropertyOptional()
  slug?: string;

  @ApiPropertyOptional()
  titleEn?: string;

  @ApiPropertyOptional({ nullable: true })
  titleZh?: string | null;

  @ApiPropertyOptional({ nullable: true })
  clientName?: string | null;

  @ApiPropertyOptional({ nullable: true })
  location?: string | null;

  @ApiPropertyOptional()
  summaryEn?: string;

  @ApiPropertyOptional({ nullable: true })
  summaryZh?: string | null;

  @ApiPropertyOptional({ nullable: true, type: String, format: "date-time" })
  completedAt?: Date | null;

  @ApiPropertyOptional()
  isPublished?: boolean;

  @ApiPropertyOptional({
    type: [String],
    description: "Replaces CaseStudyProduct rows with sortOrder = index",
  })
  productIds?: string[];
}
