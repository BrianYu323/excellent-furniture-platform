import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import {
  type CreateDocumentData,
  CreateDocumentSchema,
  DOC_STATUS_VALUES,
  DOC_TYPE_VALUES,
} from "@repo/shared";
import { CurrentUser } from "../../common/auth/current-user.decorator";
import { JwtAuthGuard } from "../../common/auth/jwt-auth.guard";
import type { AuthUser } from "../../common/auth/jwt-payload";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import {
  CreateDocumentDto,
  UpdateDocumentDto,
  UpdateDocumentStatusDto,
} from "./documents.dto";
import {
  type ListDocumentsQuery,
  ListDocumentsQuerySchema,
  type UpdateDocumentData,
  UpdateDocumentSchema,
  type UpdateDocumentStatusInput,
  UpdateDocumentStatusSchema,
} from "./documents.schemas";
import { DocumentsService } from "./documents.service";

@ApiTags("documents")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("documents")
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({
    summary: "Create a DRAFT document with concurrency-safe number and snapshot",
  })
  async create(
    @Body(new ZodValidationPipe(CreateDocumentSchema)) body: CreateDocumentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.documentsService.create(
      body as unknown as CreateDocumentData,
      user.sub,
    );
  }

  @Get()
  @ApiOperation({ summary: "List documents with filters and pagination" })
  @ApiQuery({ name: "docType", required: false, enum: DOC_TYPE_VALUES })
  @ApiQuery({ name: "status", required: false, enum: DOC_STATUS_VALUES })
  @ApiQuery({ name: "q", required: false })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "pageSize", required: false, type: Number })
  async list(
    @Query(new ZodValidationPipe(ListDocumentsQuerySchema))
    query: ListDocumentsQuery,
  ) {
    return this.documentsService.list(query);
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get document details with sorted items, parentDoc, and childDocs",
  })
  async getById(@Param("id") id: string) {
    return this.documentsService.getById(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update header/items/discount on a DRAFT document" })
  async updateDraft(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(UpdateDocumentSchema)) body: UpdateDocumentDto,
  ) {
    return this.documentsService.updateDraft(id, body as unknown as UpdateDocumentData);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Transition a document status" })
  async updateStatus(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(UpdateDocumentStatusSchema))
    body: UpdateDocumentStatusDto,
  ) {
    return this.documentsService.updateStatus(
      id,
      (body as UpdateDocumentStatusInput).status,
    );
  }

  @Post(":id/convert")
  @ApiOperation({
    summary: "Convert SENT/ACCEPTED QUOTATION->INVOICE or INVOICE->RECEIPT",
  })
  async convert(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.documentsService.convert(id, user.sub);
  }

  @Post(":id/revise")
  @ApiOperation({
    summary: "Create a new DRAFT revision from any non-DRAFT document",
  })
  async revise(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.documentsService.revise(id, user.sub);
  }
}
