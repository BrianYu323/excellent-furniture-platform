import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import type { Job } from "bullmq";
import {
  DAILY_UNREAD_INQUIRIES_JOB,
  WORKFLOWS_QUEUE_NAME,
  type WorkflowJobPayload,
} from "./workflows.constants";
import { WorkflowsService } from "./workflows.service";

/**
 * BullMQ worker executing scheduled recurring workflows in the background.
 */
@Processor(WORKFLOWS_QUEUE_NAME, {
  concurrency: 1,
})
export class WorkflowsProcessor extends WorkerHost {
  private readonly logger = new Logger(WorkflowsProcessor.name);

  constructor(private readonly workflowsService: WorkflowsService) {
    super();
  }

  @OnWorkerEvent("error")
  onWorkerError(err: Error): void {
    this.logger.warn(`BullMQ worker error (${WORKFLOWS_QUEUE_NAME}): ${err.message}`);
  }

  async process(job: Job<WorkflowJobPayload>): Promise<unknown> {
    if (job.name === DAILY_UNREAD_INQUIRIES_JOB) {
      return this.workflowsService.runUnreadInquiriesDigest();
    }

    this.logger.warn(`Received unknown workflow job "${job.name}" (${job.id ?? "no-id"})`);
    return null;
  }
}
