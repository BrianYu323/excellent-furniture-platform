import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { DEFAULT_COMPANY_PROFILE } from "@repo/shared";
import { PrismaService } from "../prisma/prisma.service";

/**
 * Health check endpoint verifying API boot and PostgreSQL connectivity.
 */
@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: "Check API and PostgreSQL health" })
  @ApiOkResponse({
    description: "Service and database health status",
    schema: {
      type: "object",
      properties: {
        status: { type: "string", example: "ok" },
        service: { type: "string", example: "excellent-furniture-api" },
        company: { type: "string", example: "EXCELLENT OFFICE FURNITURE LIMITED" },
        database: { type: "string", example: "up" },
        timestamp: { type: "string", format: "date-time" },
      },
    },
  })
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    return {
      status: "ok",
      service: "excellent-furniture-api",
      company: DEFAULT_COMPANY_PROFILE.nameEn,
      database: "up",
      timestamp: new Date().toISOString(),
    };
  }
}
