import { memberSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class MemberResponseDto extends createZodDto(memberSchema) {}
