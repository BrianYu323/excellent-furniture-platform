import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../../common/auth/jwt-auth.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { CreateInquiryDto, UpdateInquiryDto } from "./inquiries.dto";
import {
  type CreateInquiryInput,
  CreateInquirySchema,
  INQUIRY_STATUS_VALUES,
  type ListAdminInquiriesQuery,
  ListAdminInquiriesQuerySchema,
  type UpdateInquiryInput,
  UpdateInquirySchema,
} from "./inquiries.schemas";
import { InquiriesService } from "./inquiries.service";

@ApiTags("inquiries")
@Controller("inquiries")
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Get("challenge")
  @ApiOperation({ summary: "Issue a signed human-verification math challenge" })
  getChallenge() {
    return this.inquiriesService.createChallenge();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Submit a public B2B quotation/product inquiry" })
  async create(
    @Body(new ZodValidationPipe(CreateInquirySchema)) body: CreateInquiryDto,
  ) {
    return this.inquiriesService.createPublic(body as CreateInquiryInput);
  }
}

@ApiTags("admin-inquiries")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("admin/inquiries")
export class AdminInquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Get()
  @ApiOperation({ summary: "List inquiries for admin review" })
  @ApiQuery({ name: "status", required: false, enum: INQUIRY_STATUS_VALUES })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "pageSize", required: false, type: Number })
  async listAdmin(
    @Query(new ZodValidationPipe(ListAdminInquiriesQuerySchema))
    query: ListAdminInquiriesQuery,
  ) {
    return this.inquiriesService.listAdmin(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get inquiry details by ID" })
  async getById(@Param("id") id: string) {
    return this.inquiriesService.getAdminById(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update inquiry status or linked document" })
  async update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(UpdateInquirySchema)) body: UpdateInquiryDto,
  ) {
    return this.inquiriesService.updateAdmin(id, body as UpdateInquiryInput);
  }
}
