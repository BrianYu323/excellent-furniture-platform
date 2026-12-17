export const WORKFLOWS_QUEUE_NAME = "workflows";
export const DAILY_UNREAD_INQUIRIES_JOB = "daily-unread-inquiries-digest";
export const DAILY_UNREAD_INQUIRIES_SCHEDULER_ID =
  "daily-unread-inquiries-hkt-0830";
export const DEFAULT_WORKFLOW_TIMEZONE = "Asia/Hong_Kong";
export const DEFAULT_INQUIRY_DIGEST_CRON = "30 8 * * *";

export interface WorkflowJobPayload {
  trigger: "scheduled" | "manual";
}
