import { updateMemberSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class UpdateMemberDto extends createZodDto(updateMemberSchema) {}
