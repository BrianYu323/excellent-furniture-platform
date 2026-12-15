import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

/**
 * Guard delegating bearer token verification to the registered "jwt" Passport strategy.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {}
