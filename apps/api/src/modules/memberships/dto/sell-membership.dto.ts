import { sellMembershipSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class SellMembershipDto extends createZodDto(sellMembershipSchema) {}
