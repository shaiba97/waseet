import { IsBoolean, IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class SignUpDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsBoolean()
  agreedToTerms?: boolean;

  @IsOptional()
  metadata?: Record<string, unknown>;
}

export class SignInDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
