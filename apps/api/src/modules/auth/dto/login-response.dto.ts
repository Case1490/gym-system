import { loginResponseSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class LoginResponseDto extends createZodDto(loginResponseSchema) {}
