import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Prisma } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import type { AuthUser } from "../../common/auth/jwt-payload";
import { PrismaService } from "../../prisma/prisma.service";
import type { CreateUserInput, LoginInput, RegisterAdminInput } from "./auth.schemas";

const BCRYPT_ROUNDS = 12;

const USER_PUBLIC_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(input: LoginInput): Promise<{
    accessToken: string;
    user: { id: string; email: string; name: string; role: "ADMIN" | "STAFF" };
  }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        passwordHash: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const passwordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const payload: AuthUser = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async registerAdmin(input: RegisterAdminInput) {
    const email = input.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

    return this.prisma.$transaction(async (tx) => {
      // Exclusive lock on users prevents concurrent bootstrap race conditions.
      await tx.$executeRaw`LOCK TABLE "users" IN EXCLUSIVE MODE`;
      const existingCount = await tx.user.count();
      if (existingCount > 0) {
        throw new ForbiddenException(
          "Initial admin registration is disabled because users already exist",
        );
      }

      return tx.user.create({
        data: {
          email,
          name: input.name.trim(),
          passwordHash,
          role: "ADMIN",
          isActive: true,
        },
        select: USER_PUBLIC_SELECT,
      });
    });
  }

  async createUser(input: CreateUserInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(`User with email "${email}" already exists`);
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

    try {
      return await this.prisma.user.create({
        data: {
          email,
          name: input.name.trim(),
          passwordHash,
          role: input.role,
          isActive: true,
        },
        select: USER_PUBLIC_SELECT,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException(`User with email "${email}" already exists`);
      }
      throw error;
    }
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: USER_PUBLIC_SELECT,
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("User account is inactive or no longer exists");
    }

    return user;
  }
}
