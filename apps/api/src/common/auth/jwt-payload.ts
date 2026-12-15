export interface AuthUser {
  sub: string;
  email: string;
  role: "ADMIN" | "STAFF";
}
