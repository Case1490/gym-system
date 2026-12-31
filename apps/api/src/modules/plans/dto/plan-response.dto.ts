import { planSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class PlanResponseDto extends createZodDto(planSchema) {}
