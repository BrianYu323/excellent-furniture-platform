import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class LoginDto {
  @ApiProperty({ example: "admin@excellent-furniture.hk" })
  email!: string;

  @ApiProperty({ example: "StrongPassword123!" })
  password!: string;
}

export class RegisterAdminDto {
  @ApiProperty({ example: "admin@excellent-furniture.hk" })
  email!: string;

  @ApiProperty({ example: "Sam Yu" })
  name!: string;

  @ApiProperty({ minLength: 8, example: "StrongPassword123!" })
  password!: string;
}

export class CreateUserDto {
  @ApiProperty({ example: "staff@excellent-furniture.hk" })
  email!: string;

  @ApiProperty({ example: "Alice Chan" })
  name!: string;

  @ApiProperty({ minLength: 8, example: "StrongPassword123!" })
  password!: string;

  @ApiPropertyOptional({ enum: ["ADMIN", "STAFF"], default: "STAFF" })
  role?: "ADMIN" | "STAFF";
}
