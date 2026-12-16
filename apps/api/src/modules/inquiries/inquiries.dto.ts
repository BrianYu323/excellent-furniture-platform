import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { INQUIRY_STATUS_VALUES } from "./inquiries.schemas";

export class CreateInquiryDto {
  @ApiPropertyOptional({ nullable: true, example: "HK PolyU Estates Office" })
  companyName?: string | null;

  @ApiProperty({ example: "Ms. Janet Leung" })
  contactName!: string;

  @ApiPropertyOptional({ nullable: true, example: "janet.leung@example.edu.hk" })
  contactEmail?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "2766 4239" })
  contactPhone?: string | null;

  @ApiPropertyOptional({ nullable: true, example: "PQ 719, Hung Hom, Kowloon" })
  siteAddress?: string | null;

  @ApiProperty({
    maxLength: 5000,
    example: "Please quote 6 sets of 40mm acoustic office panels with wall mount installation.",
  })
  message!: string;

  @ApiProperty({ description: "Signed challenge token from GET /inquiries/challenge" })
  challengeToken!: string;

  @ApiProperty({ example: "12", description: "Answer to the verification math question" })
  challengeAnswer!: string;

  @ApiPropertyOptional({ description: "Honeypot field (leave empty)" })
  website?: string;
}

export class UpdateInquiryDto {
  @ApiPropertyOptional({ enum: INQUIRY_STATUS_VALUES })
  status?: (typeof INQUIRY_STATUS_VALUES)[number];

  @ApiPropertyOptional({ nullable: true, example: "clxdoc123456" })
  linkedDocId?: string | null;
}
