import { z } from 'zod';

export const memberMembershipStatusFilterSchema = z.enum([
  'ACTIVE',
  'EXPIRING',
  'OVERDUE',
  'FROZEN',
  'CANCELLED',
  'INACTIVE',
]);

export type MemberMembershipStatusFilter = z.infer<typeof memberMembershipStatusFilterSchema>;

const memberBaseSchema = z.object({
  documentId: z.string().min(1).max(20),
  fullName: z.string().min(1).max(200),
  email: z.string().email().optional(),
  phone: z.string().min(1).max(30).optional(),
  birthDate: z.iso.date().optional(),
  address: z.string().min(1).max(300).optional(),
  emergencyContactName: z.string().min(1).max(200).optional(),
  emergencyContactPhone: z.string().min(1).max(30).optional(),
  medicalNotes: z.string().min(1).max(2000).optional(),
});

export const createMemberSchema = memberBaseSchema;
export type CreateMemberRequest = z.infer<typeof createMemberSchema>;

export const updateMemberSchema = memberBaseSchema.partial();
export type UpdateMemberRequest = z.infer<typeof updateMemberSchema>;

export const memberSchema = z.object({
  id: z.string().uuid(),
  documentId: z.string(),
  fullName: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  birthDate: z.string().nullable(),
  address: z.string().nullable(),
  photoUrl: z.string().nullable(),
  qrCode: z.string().nullable(),
  emergencyContactName: z.string().nullable().optional(),
  emergencyContactPhone: z.string().nullable().optional(),
  medicalNotes: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type MemberResponse = z.infer<typeof memberSchema>;
