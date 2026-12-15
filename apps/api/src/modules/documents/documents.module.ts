import { Module } from "@nestjs/common";
import { DocumentNumberService } from "./document-number.service";
import { DocumentsController } from "./documents.controller";
import { DocumentsService } from "./documents.service";

@Module({
  controllers: [DocumentsController],
  providers: [DocumentsService, DocumentNumberService],
  exports: [DocumentsService, DocumentNumberService],
})
export class DocumentsModule {}
