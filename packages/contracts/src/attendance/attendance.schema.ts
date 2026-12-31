import { z } from 'zod';

export const checkinMethodSchema = z.enum(['QR', 'DOCUMENT', 'CODE']);
export type CheckinMethod = z.infer<typeof checkinMethodSchema>;

// `value` is interpreted per `method`: QR matches `Member.qrCode`, DOCUMENT
// and CODE both match `Member.documentId` (the schema has no separate short
// code field; CODE is a distinct entry channel — e.g. a self-service kiosk —
// that still resolves against the same document number, kept apart only for
// reporting via `Attendance.method`). See STATUS.md decisiones (T-3.4).
export const checkinRequestSchema = z.object({
  method: checkinMethodSchema,
  value: z.string().min(1).max(200),
});
export type CheckinRequest = z.infer<typeof checkinRequestSchema>;

export const checkinMemberSchema = z.object({
  id: z.string().uuid(),
  documentId: z.string(),
  fullName: z.string(),
  photoUrl: z.string().nullable(),
});

export const checkinResponseSchema = z.object({
  allowed: z.boolean(),
  deniedReason: z.string().nullable(),
  checkedInAt: z.string(),
  member: checkinMemberSchema,
});
export type CheckinResponse = z.infer<typeof checkinResponseSchema>;

export const attendanceSchema = z.object({
  id: z.string().uuid(),
  memberId: z.string().uuid(),
  method: checkinMethodSchema,
  allowed: z.boolean(),
  deniedReason: z.string().nullable(),
  checkedInAt: z.string(),
  createdAt: z.string(),
});
export type AttendanceResponse = z.infer<typeof attendanceSchema>;
