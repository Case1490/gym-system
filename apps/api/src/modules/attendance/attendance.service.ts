import type { AttendanceResponse, CheckinRequest, CheckinResponse } from '@gymcore/contracts';
import { Injectable } from '@nestjs/common';

import type { PaginatedResult } from '../../common/pagination/paginate';
import type { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';
import { AppConfigService } from '../../config/app-config.service';
import { deriveMembershipDisplayStatus } from '../members/domain/membership-status-engine';

import { AttendanceRepository } from './attendance.repository';
import { isDuplicateCheckin } from './domain/attendance-dedupe';
import { parseAttendanceListFilters } from './domain/attendance-list-filter';
import { toAttendanceResponse, toCheckinResponse } from './domain/attendance-mapper';
import {
  AttendanceDuplicateDomainError,
  AttendanceMemberNotFoundDomainError,
} from './domain/attendance.errors';
import { deniedReasonForStatus, isCheckinAllowed } from './domain/checkin-decision';

@Injectable()
export class AttendanceService {
  constructor(
    private readonly repository: AttendanceRepository,
    private readonly config: AppConfigService,
  ) {}

  checkin(input: CheckinRequest): Promise<CheckinResponse> {
    const now = new Date();

    return this.repository.runInTransaction(async (tx) => {
      const member = await this.repository.findMemberForCheckin(tx, input.method, input.value);
      if (!member) {
        throw new AttendanceMemberNotFoundDomainError();
      }

      const latestAttendance = await this.repository.findLatestAttendance(tx, member.id);
      if (
        isDuplicateCheckin(
          latestAttendance?.checkedInAt ?? null,
          now,
          this.config.attendance.checkinDebounceMinutes,
        )
      ) {
        throw new AttendanceDuplicateDomainError();
      }

      const membership = await this.repository.findLatestMembership(tx, member.id);
      const status = deriveMembershipDisplayStatus(
        membership ? { status: membership.status, endDate: membership.endDate } : null,
        now,
        this.config.membership.expiringSoonDays,
      );

      const allowed = isCheckinAllowed(status);
      const attendance = await this.repository.createAttendance(tx, {
        memberId: member.id,
        method: input.method,
        allowed,
        deniedReason: deniedReasonForStatus(status),
        checkedInAt: now,
      });

      return toCheckinResponse(attendance, member);
    });
  }

  async list(query: PaginationQueryDto): Promise<PaginatedResult<AttendanceResponse>> {
    const filters = parseAttendanceListFilters(query.filters);

    const result = await this.repository.paginate({
      page: query.page,
      pageSize: query.pageSize,
      ...filters,
    });

    return {
      ...result,
      data: result.data.map(toAttendanceResponse),
    };
  }
}
