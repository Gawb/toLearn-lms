import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;
  @IsString()
  firstName: string;
  @IsString()
  lastName: string;
  @IsString()
  @IsOptional()
  phone?: string;
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;
}
