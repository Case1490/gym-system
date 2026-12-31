import { checkinResponseSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class CheckinResponseDto extends createZodDto(checkinResponseSchema) {}
