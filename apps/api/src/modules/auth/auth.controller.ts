import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/auth/current-user.decorator";
import { JwtAuthGuard } from "../../common/auth/jwt-auth.guard";
import type { AuthUser } from "../../common/auth/jwt-payload";
import { Roles } from "../../common/auth/roles.decorator";
import { RolesGuard } from "../../common/auth/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { CreateUserDto, LoginDto, RegisterAdminDto } from "./auth.dto";
import {
  type CreateUserInput,
  CreateUserSchema,
  type LoginInput,
  LoginSchema,
  type RegisterAdminInput,
  RegisterAdminSchema,
} from "./auth.schemas";
import { AuthService } from "./auth.service";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Authenticate staff/admin user and issue JWT" })
  async login(@Body(new ZodValidationPipe(LoginSchema)) body: LoginDto) {
    return this.authService.login(body as LoginInput);
  }

  @Post("register-admin")
  @ApiOperation({
    summary: "Bootstrap the initial ADMIN account while the users table is empty",
  })
  async registerAdmin(
    @Body(new ZodValidationPipe(RegisterAdminSchema)) body: RegisterAdminDto,
  ) {
    return this.authService.registerAdmin(body as RegisterAdminInput);
  }

  @Post("users")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a STAFF or ADMIN user (ADMIN only)" })
  async createUser(
    @Body(new ZodValidationPipe(CreateUserSchema)) body: CreateUserDto,
  ) {
    return this.authService.createUser(body as CreateUserInput);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Return the authenticated user's profile" })
  async getMe(@CurrentUser() user: AuthUser) {
    return this.authService.getMe(user.sub);
  }
}
