import { AttendanceInvalidFilterDomainError } from './attendance.errors';

export interface AttendanceListFilter {
  memberId?: string;
  allowed?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

function parseBoolean(field: string, value: string): boolean {
  if (value !== 'true' && value !== 'false') {
    throw new AttendanceInvalidFilterDomainError(field, value);
  }
  return value === 'true';
}

function parseDate(field: string, value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AttendanceInvalidFilterDomainError(field, value);
  }
  return date;
}

export function parseAttendanceListFilters(
  filters: Record<string, string> | undefined,
): AttendanceListFilter {
  if (!filters) {
    return {};
  }

  const result: AttendanceListFilter = {};

  if (filters.memberId !== undefined) {
    result.memberId = filters.memberId;
  }
  if (filters.allowed !== undefined) {
    result.allowed = parseBoolean('allowed', filters.allowed);
  }
  if (filters.dateFrom !== undefined) {
    result.dateFrom = parseDate('dateFrom', filters.dateFrom);
  }
  if (filters.dateTo !== undefined) {
    result.dateTo = parseDate('dateTo', filters.dateTo);
  }

  return result;
}
