import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthModule } from "./health/health.module";
import { AiJobsModule } from "./modules/ai-jobs/ai-jobs.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CasesModule } from "./modules/cases/cases.module";
import { DocumentsModule } from "./modules/documents/documents.module";
import { InquiriesModule } from "./modules/inquiries/inquiries.module";
import { PdfModule } from "./modules/pdf/pdf.module";
import { ProductsModule } from "./modules/products/products.module";
import { WorkflowsModule } from "./modules/workflows/workflows.module";
import { PrismaModule } from "./prisma/prisma.module";
import { StorageModule } from "./storage/storage.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", "../../.env"],
    }),
    PrismaModule,
    StorageModule,
    HealthModule,
    AuthModule,
    ProductsModule,
    CasesModule,
    DocumentsModule,
    InquiriesModule,
    AiJobsModule,
    WorkflowsModule,
    PdfModule,
  ],
})
export class AppModule {}
