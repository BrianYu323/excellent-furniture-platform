import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { z } from "zod";
import { JwtAuthGuard } from "../../common/auth/jwt-auth.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { WorkflowsService } from "./workflows.service";

const RunInquiryDigestSchema = z
  .object({
    dryRun: z.boolean().optional(),
    to: z.string().trim().email().optional(),
  })
  .optional();

type RunInquiryDigestInput = z.infer<typeof RunInquiryDigestSchema>;

@ApiTags("workflows")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("workflows")
export class WorkflowsController {
  constructor(private readonly workflowsService: WorkflowsService) {}

  @Get("status")
  @ApiOperation({
    summary: "Get automated workflow schedule and email provider status",
  })
  getStatus() {
    return this.workflowsService.getStatus();
  }

  @Post("inquiries-digest/run")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Manually trigger the daily unread inquiries email digest",
  })
  runInquiriesDigest(
    @Body(new ZodValidationPipe(RunInquiryDigestSchema))
    body?: RunInquiryDigestInput,
  ) {
    return this.workflowsService.runUnreadInquiriesDigest({
      dryRun: body?.dryRun,
      overrideTo: body?.to ? [body.to] : undefined,
    });
  }
}
