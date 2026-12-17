import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import nodemailer from "nodemailer";

export type ActiveEmailProvider = "resend" | "smtp" | "console";

export interface SendEmailInput {
  to: string[];
  subject: string;
  html: string;
  text: string;
}

export interface SendEmailResult {
  delivered: boolean;
  provider: ActiveEmailProvider;
  messageId?: string;
  note?: string;
}

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM_ADDRESS =
  "Excellent Office Furniture <no-reply@excellent-furniture.hk>";

/**
 * Dual-mode email transport supporting Resend HTTP API and SMTP (via nodemailer),
 * with a safe console preview fallback when credentials are not yet configured.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  private getEnv(key: string): string | undefined {
    const val = this.configService.get<string>(key) ?? process.env[key];
    const trimmed = val?.trim();
    return trimmed ? trimmed : undefined;
  }

  getActiveProvider(): ActiveEmailProvider {
    const forced = (this.getEnv("EMAIL_PROVIDER") ?? "auto").toLowerCase();
    if (forced === "resend" || forced === "smtp" || forced === "console") {
      return forced;
    }

    if (this.getEnv("RESEND_API_KEY")) {
      return "resend";
    }
    if (
      this.getEnv("SMTP_HOST") &&
      this.getEnv("SMTP_USER") &&
      this.getEnv("SMTP_PASS")
    ) {
      return "smtp";
    }
    return "console";
  }

  getDefaultRecipients(): string[] {
    const raw = this.getEnv("WORKFLOW_ALERT_TO");
    if (!raw) {
      return [];
    }
    return raw
      .split(/[,;]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0 && item.includes("@"));
  }

  getFromAddress(): string {
    const configured = this.getEnv("EMAIL_FROM");
    if (configured) {
      return configured;
    }
    const smtpUser = this.getEnv("SMTP_USER");
    if (this.getActiveProvider() === "smtp" && smtpUser) {
      return `Excellent Office Furniture <${smtpUser}>`;
    }
    return DEFAULT_FROM_ADDRESS;
  }

  async sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
    if (input.to.length === 0) {
      throw new Error("Cannot send email without at least one recipient");
    }

    const provider = this.getActiveProvider();
    const from = this.getFromAddress();

    if (provider === "resend") {
      return this.sendViaResend(from, input);
    }
    if (provider === "smtp") {
      return this.sendViaSmtp(from, input);
    }

    this.logger.log(
      [
        `[Console Email Preview] To: ${input.to.join(", ")}`,
        `From: ${from}`,
        `Subject: ${input.subject}`,
        "---",
        input.text,
        "---",
      ].join("\n"),
    );

    return {
      delivered: false,
      provider: "console",
      note: "尚未設定 SMTP 或 Resend API Key，已於 API 終端機輸出預覽內容。",
    };
  }

  private async sendViaResend(
    from: string,
    input: SendEmailInput,
  ): Promise<SendEmailResult> {
    const apiKey = this.getEnv("RESEND_API_KEY");
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is required when EMAIL_PROVIDER=resend");
    }

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Resend email request failed (${response.status}): ${errorBody || response.statusText}`,
      );
    }

    const payload = (await response.json()) as { id?: string };
    return {
      delivered: true,
      provider: "resend",
      messageId: payload.id,
    };
  }

  private async sendViaSmtp(
    from: string,
    input: SendEmailInput,
  ): Promise<SendEmailResult> {
    const host = this.getEnv("SMTP_HOST");
    const user = this.getEnv("SMTP_USER");
    const pass = this.getEnv("SMTP_PASS");
    const port = Number.parseInt(this.getEnv("SMTP_PORT") ?? "587", 10) || 587;
    const secureRaw = this.getEnv("SMTP_SECURE")?.toLowerCase();
    const secure =
      secureRaw === "true" || secureRaw === "1"
        ? true
        : secureRaw === "false" || secureRaw === "0"
          ? false
          : port === 465;

    if (!host || !user || !pass) {
      throw new Error(
        "SMTP_HOST, SMTP_USER, and SMTP_PASS are required when EMAIL_PROVIDER=smtp",
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to: input.to.join(", "),
      subject: input.subject,
      html: input.html,
      text: input.text,
    });

    return {
      delivered: true,
      provider: "smtp",
      messageId: info.messageId,
    };
  }
}
