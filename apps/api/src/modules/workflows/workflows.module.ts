import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { EmailService } from "./email.service";
import { WORKFLOWS_QUEUE_NAME } from "./workflows.constants";
import { WorkflowsController } from "./workflows.controller";
import { WorkflowsProcessor } from "./workflows.processor";
import { WorkflowsService } from "./workflows.service";

@Module({
  imports: [
    BullModule.registerQueue({
      name: WORKFLOWS_QUEUE_NAME,
    }),
  ],
  controllers: [WorkflowsController],
  providers: [EmailService, WorkflowsService, WorkflowsProcessor],
  exports: [EmailService, WorkflowsService],
})
export class WorkflowsModule {}
