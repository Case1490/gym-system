import { membershipSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class MembershipResponseDto extends createZodDto(membershipSchema) {}
