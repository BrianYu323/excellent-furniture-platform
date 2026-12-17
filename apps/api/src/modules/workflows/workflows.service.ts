import { InjectQueue } from "@nestjs/bullmq";
import { Injectable, Logger, type OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Queue } from "bullmq";
import { PrismaService } from "../../prisma/prisma.service";
import { EmailService, type ActiveEmailProvider } from "./email.service";
import {
  DAILY_UNREAD_INQUIRIES_JOB,
  DAILY_UNREAD_INQUIRIES_SCHEDULER_ID,
  DEFAULT_INQUIRY_DIGEST_CRON,
  DEFAULT_WORKFLOW_TIMEZONE,
  WORKFLOWS_QUEUE_NAME,
  type WorkflowJobPayload,
} from "./workflows.constants";

export interface WorkflowStatusDto {
  enabled: boolean;
  cron: string;
  timezone: string;
  emailProvider: ActiveEmailProvider;
  recipientsConfigured: boolean;
  recipientsCount: number;
  currentUnreadCount: number;
  nextRunAt: string | null;
}

export interface WorkflowDigestRunResultDto {
  status: "SKIPPED_EMPTY" | "DRY_RUN" | "NO_RECIPIENTS" | "SENT" | "LOGGED_PREVIEW";
  unreadCount: number;
  sent: boolean;
  provider: ActiveEmailProvider;
  recipients: string[];
  subject?: string;
  messageId?: string;
  message: string;
  previewText?: string;
}

const REDIS_READY_TIMEOUT_MS = 3000;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function truncateText(raw: string, maxLen = 140): string {
  const normalized = raw.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) {
    return normalized;
  }
  return `${normalized.slice(0, maxLen - 1)}…`;
}

function formatHktDateTime(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DEFAULT_WORKFLOW_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const pick = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${pick("year")}-${pick("month")}-${pick("day")} ${pick("hour")}:${pick("minute")} HKT`;
}

function formatHktDateOnly(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: DEFAULT_WORKFLOW_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Coordinates scheduled and on-demand operational workflows (e.g., 08:30 HKT daily inquiry digest).
 */
@Injectable()
export class WorkflowsService implements OnModuleInit {
  private readonly logger = new Logger(WorkflowsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
    @InjectQueue(WORKFLOWS_QUEUE_NAME)
    private readonly workflowsQueue: Queue<WorkflowJobPayload>,
  ) {}

  private getEnv(key: string): string | undefined {
    const val = this.configService.get<string>(key) ?? process.env[key];
    const trimmed = val?.trim();
    return trimmed ? trimmed : undefined;
  }

  private getScheduleConfig(): { enabled: boolean; cron: string; timezone: string } {
    const enabledRaw = this.getEnv("WORKFLOW_INQUIRY_DIGEST_ENABLED")?.toLowerCase();
    const enabled = enabledRaw !== "false" && enabledRaw !== "0";
    const cron = this.getEnv("WORKFLOW_INQUIRY_DIGEST_CRON") ?? DEFAULT_INQUIRY_DIGEST_CRON;
    const timezone = this.getEnv("WORKFLOW_TIMEZONE") ?? DEFAULT_WORKFLOW_TIMEZONE;
    return { enabled, cron, timezone };
  }

  private getSiteBaseUrl(): string {
    const raw =
      this.getEnv("PUBLIC_SITE_URL") ??
      this.getEnv("NEXT_PUBLIC_SITE_URL") ??
      this.getEnv("WEB_ORIGIN") ??
      "http://localhost:3000";
    return raw.replace(/\/+$/, "");
  }

  onModuleInit(): void {
    this.workflowsQueue.on("error", (err: Error) => {
      this.logger.warn(`BullMQ queue error (${WORKFLOWS_QUEUE_NAME}): ${err.message}`);
    });

    void this.syncSchedulers();
  }

  private async waitForQueueReady(): Promise<void> {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        this.workflowsQueue.waitUntilReady(),
        new Promise<never>((_resolve, reject) => {
          timeoutHandle = setTimeout(() => {
            reject(new Error(`Redis connection timed out after ${REDIS_READY_TIMEOUT_MS}ms`));
          }, REDIS_READY_TIMEOUT_MS);
        }),
      ]);
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
  }

  async syncSchedulers(): Promise<void> {
    const { enabled, cron, timezone } = this.getScheduleConfig();

    try {
      await this.waitForQueueReady();

      if (!enabled) {
        await this.workflowsQueue.removeJobScheduler(DAILY_UNREAD_INQUIRIES_SCHEDULER_ID);
        this.logger.log("Daily unread inquiries workflow scheduler disabled via env.");
        return;
      }

      await this.workflowsQueue.upsertJobScheduler(
        DAILY_UNREAD_INQUIRIES_SCHEDULER_ID,
        {
          pattern: cron,
          tz: timezone,
        },
        {
          name: DAILY_UNREAD_INQUIRIES_JOB,
          data: { trigger: "scheduled" },
          opts: {
            attempts: 2,
            backoff: {
              type: "exponential",
              delay: 5000,
            },
            removeOnComplete: 50,
            removeOnFail: 50,
          },
        },
      );

      this.logger.log(
        `Registered daily unread inquiries scheduler (${cron}, tz=${timezone})`,
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Unable to sync workflow schedulers with Redis: ${msg}`);
    }
  }

  async getStatus(): Promise<WorkflowStatusDto> {
    const { enabled, cron, timezone } = this.getScheduleConfig();
    const recipients = this.emailService.getDefaultRecipients();
    const [currentUnreadCount, nextRunAt] = await Promise.all([
      this.prisma.inquiry.count({ where: { status: "NEW" } }),
      this.getNextScheduledRunIso(),
    ]);

    return {
      enabled,
      cron,
      timezone,
      emailProvider: this.emailService.getActiveProvider(),
      recipientsConfigured: recipients.length > 0,
      recipientsCount: recipients.length,
      currentUnreadCount,
      nextRunAt,
    };
  }

  private async getNextScheduledRunIso(): Promise<string | null> {
    try {
      await this.waitForQueueReady();
      const schedulers = await this.workflowsQueue.getJobSchedulers();
      const target = schedulers.find(
        (item) => item.id === DAILY_UNREAD_INQUIRIES_SCHEDULER_ID,
      );
      if (target && typeof target.next === "number" && Number.isFinite(target.next)) {
        return new Date(target.next).toISOString();
      }
      return null;
    } catch {
      return null;
    }
  }

  async runUnreadInquiriesDigest(options?: {
    dryRun?: boolean;
    overrideTo?: string[];
  }): Promise<WorkflowDigestRunResultDto> {
    const provider = this.emailService.getActiveProvider();
    const totalUnread = await this.prisma.inquiry.count({
      where: { status: "NEW" },
    });

    if (totalUnread === 0) {
      this.logger.log("Unread inquiries digest skipped: 0 NEW inquiries.");
      return {
        status: "SKIPPED_EMPTY",
        unreadCount: 0,
        sent: false,
        provider,
        recipients: [],
        message: "目前沒有未看（NEW）的客戶報價查詢，已按設定跳過發送電郵。",
      };
    }

    const unreadItems = await this.prisma.inquiry.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const todayStr = formatHktDateOnly(new Date());
    const adminInquiriesUrl = `${this.getSiteBaseUrl()}/admin/inquiries`;
    const subject = `[卓越辦公家俬] 每日未看客戶報價查詢摘要 (${todayStr}) - 共 ${totalUnread} 宗`;

    const textLines = [
      `卓越辦公家俬有限公司 — 每日未看客戶報價查詢摘要 (${todayStr})`,
      `目前共有 ${totalUnread} 宗狀態為 NEW 的未處理查詢${totalUnread > unreadItems.length ? `（以下顯示最新 ${unreadItems.length} 宗）` : ""}：`,
      "",
      ...unreadItems.map((inq, idx) => {
        const companyOrName = inq.companyName
          ? `${inq.companyName} (${inq.contactName})`
          : inq.contactName;
        const contactParts = [inq.contactPhone, inq.contactEmail].filter(Boolean);
        const contactLine =
          contactParts.length > 0 ? contactParts.join(" / ") : "未提供電話或電郵";
        return [
          `${idx + 1}. ${companyOrName} · ${formatHktDateTime(inq.createdAt)}`,
          `   聯絡：${contactLine}${inq.siteAddress ? ` | 地址：${inq.siteAddress}` : ""}`,
          `   摘要：${truncateText(inq.message)}`,
        ].join("\n");
      }),
      "",
      `登入後台處理：${adminInquiriesUrl}`,
    ];
    const text = textLines.join("\n");

    const rowsHtml = unreadItems
      .map((inq, idx) => {
        const companyOrName = inq.companyName
          ? `${escapeHtml(inq.companyName)} (${escapeHtml(inq.contactName)})`
          : escapeHtml(inq.contactName);
        const contactLine = [inq.contactPhone, inq.contactEmail]
          .filter((v): v is string => Boolean(v))
          .map(escapeHtml)
          .join(" / ") || "未提供";
        const siteLine = inq.siteAddress
          ? `<div style="color:#a3a3a3;font-size:12px;margin-top:2px;">地址：${escapeHtml(inq.siteAddress)}</div>`
          : "";

        return `
          <tr>
            <td style="padding:12px 14px;border-bottom:1px solid #262626;vertical-align:top;">
              <div style="font-weight:600;color:#ffffff;font-size:14px;">${idx + 1}. ${companyOrName}</div>
              <div style="color:#fb923c;font-size:12px;margin-top:2px;">${escapeHtml(formatHktDateTime(inq.createdAt))}</div>
              <div style="color:#d4d4d4;font-size:12px;margin-top:4px;">聯絡：${contactLine}</div>
              ${siteLine}
              <div style="color:#e5e5e5;font-size:13px;margin-top:6px;line-height:1.45;">${escapeHtml(truncateText(inq.message))}</div>
            </td>
          </tr>`;
      })
      .join("");

    const html = `
      <div style="background:#0a0a0a;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f5f5f5;">
        <div style="max-width:640px;margin:0 auto;background:#171717;border:1px solid #262626;border-radius:12px;overflow:hidden;">
          <div style="padding:20px 24px;border-bottom:1px solid #262626;background:#000000;">
            <div style="color:#fb923c;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
              Excellent Office Furniture · Daily Inquiry Digest
            </div>
            <h1 style="margin:6px 0 0;font-size:18px;color:#ffffff;">
              每日未看客戶報價查詢摘要（${escapeHtml(todayStr)}）
            </h1>
            <p style="margin:6px 0 0;font-size:13px;color:#a3a3a3;">
              目前共有 <strong style="color:#fb923c;">${totalUnread}</strong> 宗尚未處理的查詢（NEW）${
                totalUnread > unreadItems.length
                  ? `，以下顯示最新 ${unreadItems.length} 宗：`
                  : "："
              }
            </p>
          </div>
          <table style="width:100%;border-collapse:collapse;">
            <tbody>${rowsHtml}</tbody>
          </table>
          <div style="padding:18px 24px;background:#111111;">
            <a href="${escapeHtml(adminInquiriesUrl)}" style="display:inline-block;background:#f97316;color:#0a0a0a;text-decoration:none;font-weight:600;font-size:13px;padding:10px 18px;border-radius:6px;">
              前往後台查看及報價 →
            </a>
          </div>
        </div>
      </div>
    `;

    const recipients =
      options?.overrideTo && options.overrideTo.length > 0
        ? options.overrideTo
        : this.emailService.getDefaultRecipients();

    if (options?.dryRun) {
      return {
        status: "DRY_RUN",
        unreadCount: totalUnread,
        sent: false,
        provider,
        recipients,
        subject,
        previewText: text,
        message: `預覽完成：共有 ${totalUnread} 宗未看查詢（Dry Run 未實際寄出）。`,
      };
    }

    if (recipients.length === 0) {
      return {
        status: "NO_RECIPIENTS",
        unreadCount: totalUnread,
        sent: false,
        provider,
        recipients: [],
        subject,
        message: `找到 ${totalUnread} 宗未看查詢，但尚未於 apps/api/.env 設定收件人 WORKFLOW_ALERT_TO，因此未能發送電郵。`,
      };
    }

    const sendResult = await this.emailService.sendEmail({
      to: recipients,
      subject,
      html,
      text,
    });

    if (sendResult.delivered) {
      this.logger.log(
        `Sent unread inquiries digest (${totalUnread} items) via ${sendResult.provider} to ${recipients.join(", ")}`,
      );
      return {
        status: "SENT",
        unreadCount: totalUnread,
        sent: true,
        provider: sendResult.provider,
        recipients,
        subject,
        messageId: sendResult.messageId,
        message: `已透過 ${sendResult.provider.toUpperCase()} 成功發送 ${totalUnread} 宗未看查詢摘要至 ${recipients.join(", ")}。`,
      };
    }

    return {
      status: "LOGGED_PREVIEW",
      unreadCount: totalUnread,
      sent: false,
      provider: sendResult.provider,
      recipients,
      subject,
      previewText: text,
      message:
        sendResult.note ??
        `已生成 ${totalUnread} 宗未看查詢摘要（目前為 Console 預覽模式）。`,
    };
  }
}
