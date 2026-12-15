import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterAdminSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  name: z.string().trim().min(1, "Name is required").max(120),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export type RegisterAdminInput = z.infer<typeof RegisterAdminSchema>;

export const CreateUserSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  name: z.string().trim().min(1, "Name is required").max(120),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
  role: z.enum(["ADMIN", "STAFF"]).default("STAFF"),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
