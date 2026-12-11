import { IsEmail, IsString } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  name!: string;
}

export class ForgotPasswordDto {
  @IsEmail()
  email!: string;
}
