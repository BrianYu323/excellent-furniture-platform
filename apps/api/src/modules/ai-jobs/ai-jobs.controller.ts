import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { CurrentUser } from "../../common/auth/current-user.decorator";
import { JwtAuthGuard } from "../../common/auth/jwt-auth.guard";
import type { AuthUser } from "../../common/auth/jwt-payload";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import {
  AiJobAcceptedDto,
  AiJobDetailDto,
  MAX_AI_FILE_SIZE_BYTES,
  ProductDraftBodyDto,
  type ProductDraftBodyInput,
  ProductDraftBodySchema,
  RfqParseBodyDto,
  type RfqParseBodyInput,
  RfqParseBodySchema,
} from "./ai-jobs.dto";
import { AiJobsService } from "./ai-jobs.service";

@ApiTags("ai-jobs")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("ai-jobs")
export class AiJobsController {
  constructor(private readonly aiJobsService: AiJobsService) {}

  @Post("product-draft")
  @HttpCode(HttpStatus.ACCEPTED)
  @UseInterceptors(
    FilesInterceptor("files", 10, {
      limits: {
        fileSize: MAX_AI_FILE_SIZE_BYTES,
      },
    }),
  )
  @ApiConsumes("multipart/form-data")
  @ApiBody({ type: ProductDraftBodyDto })
  @ApiOperation({
    summary: "Queue an AI product draft extraction job from images, audio, and/or notes",
  })
  @ApiResponse({ status: 202, type: AiJobAcceptedDto })
  async createProductDraft(
    @CurrentUser() user: AuthUser,
    @UploadedFiles() files: Express.Multer.File[] = [],
    @Body(new ZodValidationPipe(ProductDraftBodySchema))
    body: ProductDraftBodyInput,
  ): Promise<AiJobAcceptedDto> {
    return this.aiJobsService.createProductDraftJob(user, files, body.notes);
  }

  @Post("rfq-parse")
  @HttpCode(HttpStatus.ACCEPTED)
  @UseInterceptors(
    FilesInterceptor("files", 10, {
      limits: {
        fileSize: MAX_AI_FILE_SIZE_BYTES,
      },
    }),
  )
  @ApiConsumes("multipart/form-data")
  @ApiBody({ type: RfqParseBodyDto })
  @ApiOperation({
    summary: "Queue an AI RFQ parse job from PDFs, images, and/or text",
  })
  @ApiResponse({ status: 202, type: AiJobAcceptedDto })
  async createRfqParse(
    @CurrentUser() user: AuthUser,
    @UploadedFiles() files: Express.Multer.File[] = [],
    @Body(new ZodValidationPipe(RfqParseBodySchema))
    body: RfqParseBodyInput,
  ): Promise<AiJobAcceptedDto> {
    return this.aiJobsService.createRfqParseJob(user, files, body.text);
  }

  @Get(":id")
  @ApiOperation({ summary: "Fetch AI job status and parsed structured output" })
  @ApiResponse({ status: 200, type: AiJobDetailDto })
  async getJob(@Param("id") id: string): Promise<AiJobDetailDto> {
    return this.aiJobsService.getJobById(id);
  }
}
