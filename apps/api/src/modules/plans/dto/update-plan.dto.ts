import { updatePlanSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class UpdatePlanDto extends createZodDto(updatePlanSchema) {}
