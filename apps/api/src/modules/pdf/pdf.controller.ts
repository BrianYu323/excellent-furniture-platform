import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Res,
  StreamableFile,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from "@nestjs/swagger";
import type { Response } from "express";
import { JwtAuthGuard } from "../../common/auth/jwt-auth.guard";
import { PrismaService } from "../../prisma/prisma.service";
import { StorageService } from "../../storage/storage.service";
import { PdfService } from "./pdf.service";

function formatTimestampUtc(date: Date): string {
  const yyyy = String(date.getUTCFullYear());
  const MM = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const HH = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  return `${yyyy}${MM}${dd}${HH}${mm}${ss}`;
}

function buildContentDisposition(docNumber: string): string {
  const sanitized = docNumber.replace(/["\r\n\\/]/g, "_");
  return `inline; filename="${sanitized}.pdf"`;
}

@ApiTags("pdf")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("documents")
export class PdfController {
  private readonly logger = new Logger(PdfController.name);

  constructor(
    private readonly pdfService: PdfService,
    private readonly storageService: StorageService,
    private readonly prisma: PrismaService,
  ) {}

  @Post(":id/pdf")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Render document PDF, persist to storage when available, and return PDF stream",
  })
  @ApiParam({ name: "id", type: String })
  @ApiProduces("application/pdf")
  @ApiOkResponse({ description: "Generated A4 PDF binary stream" })
  async generateAndStorePdf(
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { buffer, document } = await this.pdfService.renderDocumentPdf(id);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", buildContentDisposition(document.docNumber));

    const timestamp = formatTimestampUtc(new Date());
    const key = `documents/${id}/${document.docNumber.replace(/\s+/g, "_")}-${timestamp}.pdf`;

    try {
      await this.storageService.uploadBuffer(key, buffer, "application/pdf");
      await this.prisma.document.update({
        where: { id },
        data: { pdfStorageKey: key },
      });
      const url = await this.storageService.getPublicOrSignedUrl(key);
      res.setHeader("X-Pdf-Storage-Key", key);
      res.setHeader("X-Pdf-Url", url);
    } catch (error) {
      this.logger.warn(
        `Failed to upload PDF for document ${id} to storage; returning inline stream without persistence: ${error instanceof Error ? error.message : String(error)}`,
      );
      res.setHeader("X-Pdf-Storage", "unavailable");
    }

    return new StreamableFile(buffer);
  }

  @Get(":id/pdf")
  @ApiOperation({
    summary: "Preview rendered document PDF without uploading to storage",
  })
  @ApiParam({ name: "id", type: String })
  @ApiProduces("application/pdf")
  @ApiOkResponse({ description: "Preview A4 PDF binary stream" })
  async previewPdf(
    @Param("id") id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { buffer, document } = await this.pdfService.renderDocumentPdf(id);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", buildContentDisposition(document.docNumber));

    return new StreamableFile(buffer);
  }
}
