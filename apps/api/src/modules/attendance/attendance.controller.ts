import type { AttendanceResponse, CheckinResponse } from '@gymcore/contracts';
import { Body, Controller, Get, Post, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Audit } from '../../common/audit/audit.decorator';
import { AuditInterceptor } from '../../common/audit/audit.interceptor';
import { CheckAbility } from '../../common/guards/check-ability.decorator';
import { PoliciesGuard } from '../../common/guards/policies.guard';
import type { PaginatedResult } from '../../common/pagination/paginate';
import { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { AttendanceService } from './attendance.service';
import { AttendanceListResponseDto } from './dto/attendance-list-response.dto';
import { CheckinResponseDto } from './dto/checkin-response.dto';
import { CheckinDto } from './dto/checkin.dto';

@ApiTags('attendance')
@ApiBearerAuth()
@Controller('attendance')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('checkin')
  @CheckAbility({ action: 'create', subject: 'Attendance' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'CREATE', entityType: 'Attendance' })
  @ApiOperation({ summary: 'Registra el check-in de un socio por QR, documento o codigo' })
  @ApiOkResponse({ type: CheckinResponseDto })
  checkin(@Body() dto: CheckinDto): Promise<CheckinResponse> {
    return this.attendanceService.checkin(dto);
  }

  @Get()
  @CheckAbility({ action: 'read', subject: 'Attendance' })
  @ApiOperation({ summary: 'Historial paginado de check-ins' })
  @ApiOkResponse({ type: AttendanceListResponseDto })
  list(@Query() query: PaginationQueryDto): Promise<PaginatedResult<AttendanceResponse>> {
    return this.attendanceService.list(query);
  }
}
