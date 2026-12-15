import { Logger } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import type { JwtSignOptions } from "@nestjs/jwt";

const DEV_JWT_SECRET_FALLBACK = "dev-only-jwt-secret-change-me";
let hasWarnedFallbackSecret = false;

/**
 * Resolves the JWT signing secret from configuration or environment.
 * Throws in production if JWT_SECRET is missing; falls back with a warning in non-production.
 */
export function resolveJwtSecret(configService: ConfigService, logger?: Logger): string {
  const secret = (configService.get<string>("JWT_SECRET") ?? process.env.JWT_SECRET)?.trim();
  if (secret) {
    return secret;
  }

  const nodeEnv = (configService.get<string>("NODE_ENV") ?? process.env.NODE_ENV)?.trim();
  if (nodeEnv === "production") {
    throw new Error("JWT_SECRET environment variable is required when NODE_ENV=production");
  }

  if (!hasWarnedFallbackSecret) {
    hasWarnedFallbackSecret = true;
    (logger ?? new Logger("AuthConfig")).warn(
      "JWT_SECRET is not set; falling back to an insecure development secret.",
    );
  }

  return DEV_JWT_SECRET_FALLBACK;
}

/**
 * Resolves the JWT expiration duration, defaulting to "12h".
 */
export function resolveJwtExpiresIn(
  configService: ConfigService,
): NonNullable<JwtSignOptions["expiresIn"]> {
  const raw = (configService.get<string>("JWT_EXPIRES_IN") ?? process.env.JWT_EXPIRES_IN)?.trim();
  return (raw || "12h") as NonNullable<JwtSignOptions["expiresIn"]>;
}
