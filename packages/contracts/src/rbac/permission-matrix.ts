import type { z } from 'zod';

import type { authRoleSchema } from '../auth';

export type Role = z.infer<typeof authRoleSchema>;

export const CASL_ACTIONS = ['manage', 'create', 'read', 'update', 'delete'] as const;
export type Action = (typeof CASL_ACTIONS)[number];

export type Subject =
  | 'all'
  | 'Member'
  | 'MedicalRecord'
  | 'Membership'
  | 'Payment'
  | 'Attendance'
  | 'Class'
  | 'Routine'
  | 'Measurement'
  | 'Inventory'
  | 'Sale'
  | 'Plan'
  | 'Report'
  | 'Staff'
  | 'Audit';

export interface PermissionRule {
  action: Action;
  subject: Subject;
}

export const PERMISSION_MATRIX: Record<Role, PermissionRule[]> = {
  ADMIN: [{ action: 'manage', subject: 'all' }],
  RECEPTION: [
    { action: 'manage', subject: 'Member' },
    { action: 'manage', subject: 'MedicalRecord' },
    { action: 'manage', subject: 'Membership' },
    { action: 'manage', subject: 'Payment' },
    { action: 'manage', subject: 'Attendance' },
    { action: 'manage', subject: 'Sale' },
    { action: 'read', subject: 'Class' },
    { action: 'read', subject: 'Plan' },
    { action: 'read', subject: 'Report' },
  ],
  COACH: [
    { action: 'read', subject: 'Member' },
    { action: 'manage', subject: 'Class' },
    { action: 'manage', subject: 'Routine' },
    { action: 'manage', subject: 'Measurement' },
    { action: 'read', subject: 'Attendance' },
  ],
  MEMBER: [],
};
