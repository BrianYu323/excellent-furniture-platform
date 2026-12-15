import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Prisma } from "@prisma/client";
import {
  CompanySnapshotSchema,
  DEFAULT_COMPANY_PROFILE,
  type CompanySnapshot,
} from "@repo/shared";
import { chromium, type Browser } from "playwright";
import { PrismaService } from "../../prisma/prisma.service";
import { renderDocumentHtml } from "./templates/document.template";

export type DocumentWithItems = Prisma.DocumentGetPayload<{
  include: { items: true };
}>;

export interface RenderedPdfResult {
  buffer: Buffer;
  document: DocumentWithItems;
}

function resolveCompanySnapshot(raw: unknown): CompanySnapshot {
  const direct = CompanySnapshotSchema.safeParse(raw);
  if (direct.success) {
    return direct.data;
  }

  const record =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const merged: Record<string, unknown> = { ...DEFAULT_COMPANY_PROFILE };

  for (const [key, value] of Object.entries(record)) {
    if (typeof value === "string" && value.trim().length > 0) {
      merged[key] = value;
    }
  }

  const fallback = CompanySnapshotSchema.safeParse(merged);
  return fallback.success ? fallback.data : { ...DEFAULT_COMPANY_PROFILE };
}

@Injectable()
export class PdfService implements OnModuleDestroy {
  private readonly logger = new Logger(PdfService.name);
  private browser: Browser | null = null;
  private browserPromise: Promise<Browser> | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private getEnv(key: string): string | undefined {
    const val = this.configService.get<string>(key) ?? process.env[key];
    const trimmed = val?.trim();
    return trimmed ? trimmed : undefined;
  }

  private async launchBrowser(): Promise<Browser> {
    const executablePath = this.getEnv("PDF_BROWSER_EXECUTABLE_PATH");
    if (executablePath) {
      return chromium.launch({ headless: true, executablePath });
    }

    const channel = this.getEnv("PDF_BROWSER_CHANNEL");
    if (channel) {
      return chromium.launch({ headless: true, channel });
    }

    const attempts: Array<{ label: string; options: Parameters<typeof chromium.launch>[0] }> = [
      { label: "bundled chromium", options: { headless: true } },
      { label: "msedge", options: { headless: true, channel: "msedge" } },
      { label: "chrome", options: { headless: true, channel: "chrome" } },
    ];

    let lastError: unknown;
    for (const attempt of attempts) {
      try {
        const launched = await chromium.launch(attempt.options);
        if (attempt.label !== "bundled chromium") {
          this.logger.log(`Launched Playwright browser using fallback channel "${attempt.label}"`);
        }
        return launched;
      } catch (err) {
        lastError = err;
        this.logger.debug(
          `Playwright launch failed for ${attempt.label}: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to launch Chromium/Edge/Chrome browser for PDF generation");
  }

  private async getBrowser(): Promise<Browser> {
    if (this.browser?.isConnected()) {
      return this.browser;
    }

    if (!this.browserPromise) {
      this.browserPromise = this.launchBrowser()
        .then((launched) => {
          this.browser = launched;
          launched.on("disconnected", () => {
            if (this.browser === launched) {
              this.browser = null;
            }
            this.browserPromise = null;
          });
          return launched;
        })
        .catch((err) => {
          this.browserPromise = null;
          throw err;
        });
    }

    return this.browserPromise;
  }

  async onModuleDestroy(): Promise<void> {
    const active = this.browser ?? (await this.browserPromise?.catch(() => null));
    this.browser = null;
    this.browserPromise = null;
    if (active) {
      await active.close().catch((err) => {
        this.logger.warn(
          `Failed to close Playwright browser cleanly: ${err instanceof Error ? err.message : String(err)}`,
        );
      });
    }
  }

  async renderDocumentPdf(documentId: string): Promise<RenderedPdfResult> {
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: {
        items: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    if (!document) {
      throw new NotFoundException(`Document "${documentId}" not found`);
    }

    const company = resolveCompanySnapshot(document.companySnapshotJson);
    const html = renderDocumentHtml({
      docNumber: document.docNumber,
      docType: document.docType,
      issueDate: document.issueDate,
      salesRepName: document.salesRepName,
      customerName: document.customerName,
      customerAddress: document.customerAddress,
      siteAddress: document.siteAddress,
      customerAttn: document.customerAttn,
      customerTel: document.customerTel,
      company,
      subtotalCents: document.subtotalCents,
      discountCents: document.discountCents,
      totalCents: document.totalCents,
      validityTerms: document.validityTerms,
      deliveryTerms: document.deliveryTerms,
      paymentTerms: document.paymentTerms,
      items: document.items,
    });

    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      await page.setContent(html, { waitUntil: "load" });
      const pdfBytes = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: {
          top: "14mm",
          right: "14mm",
          bottom: "14mm",
          left: "14mm",
        },
      });

      return {
        buffer: Buffer.from(pdfBytes),
        document,
      };
    } finally {
      await page.close().catch(() => undefined);
    }
  }
}
