import type { z } from 'zod';

import { authUserSchema } from './auth-user.schema';

export const meResponseSchema = authUserSchema;

export type MeResponse = z.infer<typeof meResponseSchema>;
