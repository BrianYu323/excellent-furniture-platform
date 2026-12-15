import { Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { AuthUser } from "../../common/auth/jwt-payload";
import { PrismaService } from "../../prisma/prisma.service";
import { resolveJwtSecret } from "./auth.config";

interface JwtRawPayload {
  sub?: string;
  email?: string;
  role?: string;
}

/**
 * Passport JWT strategy ("jwt") verifying bearer tokens and ensuring the user exists and is active.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, "jwt") {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: resolveJwtSecret(configService),
    });
  }

  async validate(payload: JwtRawPayload): Promise<AuthUser> {
    if (!payload?.sub) {
      throw new UnauthorizedException("Invalid token payload");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      this.logger.debug(`Rejected JWT for missing or inactive user: ${payload.sub}`);
      throw new UnauthorizedException("User account is inactive or no longer exists");
    }

    return {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
