import "reflect-metadata";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { PdfModule } from "../src/modules/pdf/pdf.module";
import { PdfService } from "../src/modules/pdf/pdf.service";
import { PrismaModule } from "../src/prisma/prisma.module";
import { PrismaService } from "../src/prisma/prisma.service";
import { StorageModule } from "../src/storage/storage.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", "../../.env"],
    }),
    PrismaModule,
    StorageModule,
    PdfModule,
  ],
})
class RenderSamplePdfAppModule {}

async function main(): Promise<void> {
  const app = await NestFactory.createApplicationContext(RenderSamplePdfAppModule, {
    logger: ["error", "warn"],
  });

  try {
    const prisma = app.get(PrismaService);
    const pdfService = app.get(PdfService);

    const targetDocNumber = "SQ 2026-018611";
    const doc = await prisma.document.findUnique({
      where: { docNumber: targetDocNumber },
    });

    if (!doc) {
      throw new Error(
        `Document "${targetDocNumber}" was not found. Seed the database before running this script.`,
      );
    }

    const { buffer } = await pdfService.renderDocumentPdf(doc.id);
    const outputPath = path.join(os.tmpdir(), "SQ_2026-018611.pdf");
    await fs.writeFile(outputPath, buffer);

    console.log(`Rendered ${targetDocNumber} to ${outputPath} (${buffer.byteLength} bytes)`);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error("Failed to render sample PDF:", error);
  process.exitCode = 1;
});
