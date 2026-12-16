import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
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
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../../common/auth/jwt-auth.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import {
  CreateCaseDto,
  DeleteCaseImageDto,
  SetCaseCoverImageDto,
  UpdateCaseDto,
} from "./cases.dto";
import {
  type CreateCaseInput,
  CreateCaseSchema,
  type DeleteCaseImageInput,
  DeleteCaseImageSchema,
  type ListAdminCasesQuery,
  ListAdminCasesQuerySchema,
  type ListPublicCasesQuery,
  ListPublicCasesQuerySchema,
  type SetCaseCoverImageInput,
  SetCaseCoverImageSchema,
  type UpdateCaseInput,
  UpdateCaseSchema,
} from "./cases.schemas";
import { CasesService } from "./cases.service";

@ApiTags("cases")
@Controller("cases")
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Get()
  @ApiOperation({ summary: "List published case studies" })
  @ApiQuery({ name: "q", required: false })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "pageSize", required: false, type: Number })
  async listPublic(
    @Query(new ZodValidationPipe(ListPublicCasesQuerySchema))
    query: ListPublicCasesQuery,
  ) {
    return this.casesService.listPublic(query);
  }

  @Get(":slug")
  @ApiOperation({ summary: "Get a single published case study by slug" })
  async getPublic(@Param("slug") slug: string) {
    return this.casesService.getPublicBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a case study (authenticated staff/admin)" })
  async create(
    @Body(new ZodValidationPipe(CreateCaseSchema)) body: CreateCaseDto,
  ) {
    return this.casesService.create(body as CreateCaseInput);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Update a case study and optionally replace linked products",
  })
  async update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(UpdateCaseSchema)) body: UpdateCaseDto,
  ) {
    return this.casesService.update(id, body as UpdateCaseInput);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete a case study" })
  async remove(@Param("id") id: string) {
    return this.casesService.remove(id);
  }

  @Post(":id/images")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FilesInterceptor("files", 10))
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: { type: "string", format: "binary" },
        },
      },
    },
  })
  @ApiOperation({ summary: "Upload up to 10 case study images (jpeg/png/webp, <=10MB each)" })
  async uploadImages(
    @Param("id") id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.casesService.uploadImages(id, files);
  }

  @Patch(":id/cover-image")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Set the primary cover image for a case study" })
  async setCoverImage(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(SetCaseCoverImageSchema)) body: SetCaseCoverImageDto,
  ) {
    return this.casesService.setCoverImage(id, (body as SetCaseCoverImageInput).key);
  }

  @Delete(":id/images")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Remove an image from a case study and delete from storage" })
  async deleteImage(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(DeleteCaseImageSchema)) body: DeleteCaseImageDto,
  ) {
    return this.casesService.deleteImage(id, (body as DeleteCaseImageInput).key);
  }
}

@ApiTags("admin-cases")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("admin/cases")
export class AdminCasesController {
  constructor(private readonly casesService: CasesService) {}

  @Get()
  @ApiOperation({ summary: "List all case studies (published and drafts) for admin" })
  @ApiQuery({ name: "isPublished", required: false, type: Boolean })
  @ApiQuery({ name: "q", required: false })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "pageSize", required: false, type: Number })
  async listAdmin(
    @Query(new ZodValidationPipe(ListAdminCasesQuerySchema))
    query: ListAdminCasesQuery,
  ) {
    return this.casesService.listAdmin(query);
  }
}
