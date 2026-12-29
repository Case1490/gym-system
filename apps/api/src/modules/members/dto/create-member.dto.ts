import { createMemberSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class CreateMemberDto extends createZodDto(createMemberSchema) {}
