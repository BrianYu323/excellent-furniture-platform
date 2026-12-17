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
  CreateProductDto,
  DeleteProductImageDto,
  SetProductCoverImageDto,
  UpdateProductDto,
} from "./products.dto";
import {
  type CreateProductCategoryInput,
  CreateProductCategorySchema,
  type CreateProductInput,
  CreateProductSchema,
  type DeleteProductImageInput,
  DeleteProductImageSchema,
  type ListAdminProductsQuery,
  ListAdminProductsQuerySchema,
  type ListPublicProductsQuery,
  ListPublicProductsQuerySchema,
  type SetProductCoverImageInput,
  SetProductCoverImageSchema,
  type UpdateProductInput,
  UpdateProductSchema,
} from "./products.schemas";
import { ProductsService } from "./products.service";

@ApiTags("products")
@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: "List ACTIVE products for public catalog" })
  @ApiQuery({ name: "category", required: false })
  @ApiQuery({ name: "q", required: false })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "pageSize", required: false, type: Number })
  async listPublic(
    @Query(new ZodValidationPipe(ListPublicProductsQuerySchema))
    query: ListPublicProductsQuery,
  ) {
    return this.productsService.listPublic(query);
  }

  @Get("categories")
  @ApiOperation({ summary: "List distinct sorted ACTIVE product categories" })
  async listCategories() {
    return this.productsService.listPublicCategories();
  }

  @Get(":idOrSlug")
  @ApiOperation({ summary: "Get a single ACTIVE product by ID or slug" })
  async getPublic(@Param("idOrSlug") idOrSlug: string) {
    return this.productsService.getPublicByIdOrSlug(idOrSlug);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a product (authenticated staff/admin)" })
  async create(
    @Body(new ZodValidationPipe(CreateProductSchema)) body: CreateProductDto,
  ) {
    return this.productsService.create(body as CreateProductInput);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update a product (authenticated staff/admin)" })
  async update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(UpdateProductSchema)) body: UpdateProductDto,
  ) {
    return this.productsService.update(id, body as UpdateProductInput);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Soft-delete a product by setting status=ARCHIVED" })
  async remove(@Param("id") id: string) {
    return this.productsService.softDelete(id);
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
  @ApiOperation({ summary: "Upload up to 10 product images (jpeg/png/webp, <=10MB each)" })
  async uploadImages(
    @Param("id") id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productsService.uploadImages(id, files);
  }

  @Patch(":id/cover-image")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Set the primary cover image for a product" })
  async setCoverImage(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(SetProductCoverImageSchema)) body: SetProductCoverImageDto,
  ) {
    return this.productsService.setCoverImage(id, (body as SetProductCoverImageInput).key);
  }

  @Delete(":id/images")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Remove an image from a product and delete from storage" })
  async deleteImage(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(DeleteProductImageSchema)) body: DeleteProductImageDto,
  ) {
    return this.productsService.deleteImage(id, (body as DeleteProductImageInput).key);
  }
}

@ApiTags("admin-products")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("admin/products")
export class AdminProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: "List all products across statuses for admin" })
  @ApiQuery({ name: "status", required: false, enum: ["DRAFT", "ACTIVE", "ARCHIVED"] })
  @ApiQuery({ name: "category", required: false })
  @ApiQuery({ name: "q", required: false })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "pageSize", required: false, type: Number })
  async listAdmin(
    @Query(new ZodValidationPipe(ListAdminProductsQuerySchema))
    query: ListAdminProductsQuery,
  ) {
    return this.productsService.listAdmin(query);
  }

  @Get("categories")
  @ApiOperation({ summary: "List managed product categories with product counts" })
  async listCategories() {
    return this.productsService.listAdminCategories();
  }

  @Post("categories")
  @ApiOperation({ summary: "Create a managed product category" })
  async createCategory(
    @Body(new ZodValidationPipe(CreateProductCategorySchema))
    body: CreateProductCategoryInput,
  ) {
    return this.productsService.createCategory(body.name);
  }

  @Delete("categories/:id")
  @ApiOperation({ summary: "Delete an unused managed product category" })
  async deleteCategory(@Param("id") id: string) {
    return this.productsService.deleteCategory(id);
  }
}
