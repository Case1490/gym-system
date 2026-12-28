import { z } from 'zod';

import { authUserSchema } from './auth-user.schema';

export const loginResponseSchema = z.object({
  accessToken: z.string().min(1),
  user: authUserSchema,
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;
