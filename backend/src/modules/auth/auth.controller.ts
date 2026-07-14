import { Controller, Route, Post, Body, SuccessResponse, Response } from 'tsoa';
import { RegisterUserDto } from './dto/register.dto.js';

@Route('auth')
export class AuthController extends Controller {

  @Post('register')
  @SuccessResponse(201, 'Created')
  @Response(400, 'Bad Request Validation Error')
  public async register(
    @Body() requestBody: RegisterUserDto
  ): Promise<{ message: string; userId: string }> {
    
    this.setStatus(201); 

    return {
      message: "User registered successfully",
      userId: "generated-uuid"
    };
  }
}