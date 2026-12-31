import type { AttendanceResponse, CheckinResponse } from '@gymcore/contracts';
import type { Attendance, Member } from '@prisma/client';

export function toCheckinResponse(attendance: Attendance, member: Member): CheckinResponse {
  return {
    allowed: attendance.allowed,
    deniedReason: attendance.deniedReason,
    checkedInAt: attendance.checkedInAt.toISOString(),
    member: {
      id: member.id,
      documentId: member.documentId,
      fullName: member.fullName,
      photoUrl: member.photoUrl,
    },
  };
}

export function toAttendanceResponse(attendance: Attendance): AttendanceResponse {
  return {
    id: attendance.id,
    memberId: attendance.memberId,
    method: attendance.method,
    allowed: attendance.allowed,
    deniedReason: attendance.deniedReason,
    checkedInAt: attendance.checkedInAt.toISOString(),
    createdAt: attendance.createdAt.toISOString(),
  };
}
