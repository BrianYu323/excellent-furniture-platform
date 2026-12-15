import { SetMetadata } from "@nestjs/common";
import type { AuthUser } from "./jwt-payload";

export const ROLES_KEY = "roles";

/**
 * Declares required user roles for a controller or route handler.
 */
export const Roles = (...roles: AuthUser["role"][]): MethodDecorator & ClassDecorator =>
  SetMetadata(ROLES_KEY, roles);
