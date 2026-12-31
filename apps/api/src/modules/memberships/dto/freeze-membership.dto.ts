import { freezeMembershipSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class FreezeMembershipDto extends createZodDto(freezeMembershipSchema) {}
