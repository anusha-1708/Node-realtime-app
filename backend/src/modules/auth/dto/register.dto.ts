import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterUserDto {
  /**
   * @example anusha_shripati
   */
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username!: string;

  /**
   * @example user@example.com
   */
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email!: string;

  /**
   * @example securePassword123
   */
  @IsString()
  @MinLength(6)
  password!: string;
}