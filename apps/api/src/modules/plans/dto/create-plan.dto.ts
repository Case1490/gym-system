import { createPlanSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class CreatePlanDto extends createZodDto(createPlanSchema) {}
