import { z } from 'zod';

export const authRoleSchema = z.enum(['ADMIN', 'RECEPTION', 'COACH', 'MEMBER']);

export const authUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().min(1),
  role: authRoleSchema,
});

export type AuthUser = z.infer<typeof authUserSchema>;
