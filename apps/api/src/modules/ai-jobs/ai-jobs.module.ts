import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AiJobsController } from "./ai-jobs.controller";
import { AI_JOBS_QUEUE_NAME } from "./ai-jobs.dto";
import { AiJobsProcessor } from "./ai-jobs.processor";
import { AiJobsService } from "./ai-jobs.service";
import { AiProviderFactory } from "./providers/ai-provider.factory";

function buildRedisConnectionOptions(redisUrl: string) {
  const parsed = new URL(redisUrl);
  const username = parsed.username
    ? decodeURIComponent(parsed.username)
    : undefined;
  const password = parsed.password
    ? decodeURIComponent(parsed.password)
    : undefined;

  return {
    host: parsed.hostname || "localhost",
    port: parsed.port ? Number(parsed.port) : 6379,
    ...(username ? { username } : {}),
    ...(password ? { password } : {}),
    ...(parsed.protocol === "rediss:" ? { tls: {} } : {}),
    maxRetriesPerRequest: null,
    lazyConnect: true,
    retryStrategy: (times: number) => Math.min(Math.max(times * 500, 500), 10000),
  };
}

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl =
          configService.get<string>("REDIS_URL")?.trim() ||
          process.env.REDIS_URL?.trim() ||
          "redis://localhost:6379";

        return {
          connection: buildRedisConnectionOptions(redisUrl),
        };
      },
    }),
    BullModule.registerQueue({
      name: AI_JOBS_QUEUE_NAME,
    }),
  ],
  controllers: [AiJobsController],
  providers: [AiProviderFactory, AiJobsService, AiJobsProcessor],
  exports: [AiJobsService],
})
export class AiJobsModule {}
