import { checkinRequestSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class CheckinDto extends createZodDto(checkinRequestSchema) {}
