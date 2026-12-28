import { meResponseSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class MeResponseDto extends createZodDto(meResponseSchema) {}
