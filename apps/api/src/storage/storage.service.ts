import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Shared S3/MinIO object storage service.
 * Never performs network I/O at module boot so the API starts even when MinIO is offline.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly endpoint: string | undefined;
  private readonly bucket: string | undefined;
  private readonly accessKey: string | undefined;
  private readonly secretKey: string | undefined;
  private readonly region: string;
  private readonly publicBaseUrl: string | undefined;
  private readonly signedUrlTtlSeconds: number;
  private readonly client: S3Client | null;
  private ensureBucketPromise: Promise<void> | null = null;
  private bucketEnsured = false;

  constructor(private readonly configService: ConfigService) {
    this.endpoint =
      this.getEnv("S3_ENDPOINT") ?? this.getEnv("MINIO_ENDPOINT");
    this.bucket =
      this.getEnv("S3_BUCKET") ?? this.getEnv("MINIO_BUCKET");
    this.accessKey =
      this.getEnv("S3_ACCESS_KEY") ?? this.getEnv("MINIO_ROOT_USER");
    this.secretKey =
      this.getEnv("S3_SECRET_KEY") ?? this.getEnv("MINIO_ROOT_PASSWORD");
    this.region = this.getEnv("S3_REGION") ?? "us-east-1";

    const rawPublicBase = this.getEnv("S3_PUBLIC_BASE_URL");
    this.publicBaseUrl = rawPublicBase ? rawPublicBase.replace(/\/+$/, "") : undefined;

    const rawTtl = Number(this.getEnv("S3_SIGNED_URL_TTL_SECONDS") ?? "3600");
    this.signedUrlTtlSeconds = Number.isFinite(rawTtl) && rawTtl > 0 ? Math.floor(rawTtl) : 3600;

    if (this.isConfigured()) {
      this.client = new S3Client({
        endpoint: this.endpoint,
        region: this.region,
        forcePathStyle: true,
        credentials: {
          accessKeyId: this.accessKey!,
          secretAccessKey: this.secretKey!,
        },
      });
    } else {
      this.client = null;
      this.logger.warn(
        "S3/MinIO storage is not fully configured; uploads and signed URLs will be unavailable.",
      );
    }
  }

  private getEnv(key: string): string | undefined {
    const val = this.configService.get<string>(key) ?? process.env[key];
    const trimmed = val?.trim();
    return trimmed ? trimmed : undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.endpoint && this.bucket && this.accessKey && this.secretKey);
  }

  private requireClient(): { client: S3Client; bucket: string } {
    if (!this.client || !this.bucket) {
      throw new Error(
        "S3/MinIO storage is not configured (set S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY).",
      );
    }
    return { client: this.client, bucket: this.bucket };
  }

  private async ensureBucketExists(): Promise<void> {
    if (this.bucketEnsured) {
      return;
    }
    if (this.ensureBucketPromise) {
      return this.ensureBucketPromise;
    }

    const { client, bucket } = this.requireClient();
    this.ensureBucketPromise = (async () => {
      try {
        await client.send(new HeadBucketCommand({ Bucket: bucket }));
        this.bucketEnsured = true;
      } catch (err: unknown) {
        const status = (err as { $metadata?: { httpStatusCode?: number }; name?: string })
          ?.$metadata?.httpStatusCode;
        const name = (err as { name?: string })?.name;
        if (status === 404 || name === "NotFound" || name === "NoSuchBucket") {
          await client.send(new CreateBucketCommand({ Bucket: bucket }));
          this.bucketEnsured = true;
          this.logger.log(`Created S3 bucket "${bucket}"`);
        } else {
          throw err;
        }
      }
    })().finally(() => {
      this.ensureBucketPromise = null;
    });

    return this.ensureBucketPromise;
  }

  async uploadBuffer(key: string, buffer: Buffer, contentType: string): Promise<string> {
    const { client, bucket } = this.requireClient();
    const normalizedKey = key.replace(/^\/+/, "");
    await this.ensureBucketExists();

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: normalizedKey,
        Body: buffer,
        ContentType: contentType,
      }),
    );

    return normalizedKey;
  }

  async getPublicOrSignedUrl(key: string): Promise<string> {
    const normalizedKey = key.replace(/^\/+/, "");
    if (this.publicBaseUrl) {
      return `${this.publicBaseUrl}/${normalizedKey}`;
    }

    if (!this.client || !this.bucket) {
      return normalizedKey;
    }

    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: normalizedKey,
      }),
      { expiresIn: this.signedUrlTtlSeconds },
    );
  }

  async getObjectBuffer(key: string): Promise<Buffer> {
    const { client, bucket } = this.requireClient();
    const normalizedKey = key.replace(/^\/+/, "");
    const response = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: normalizedKey,
      }),
    );

    if (!response.Body) {
      throw new Error(`Empty S3 response body for key "${normalizedKey}"`);
    }

    const bytes = await response.Body.transformToByteArray();
    return Buffer.from(bytes);
  }

  async deleteObject(key: string): Promise<void> {
    const { client, bucket } = this.requireClient();
    const normalizedKey = key.replace(/^\/+/, "");
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: normalizedKey,
      }),
    );
  }
}
