import { Module } from '@nestjs/common';

import { PoliciesGuard } from '../../common/guards/policies.guard';
import { AbilityFactory } from '../auth/ability/ability.factory';

import { AttendanceController } from './attendance.controller';
import { AttendanceRepository } from './attendance.repository';
import { AttendanceService } from './attendance.service';

@Module({
  controllers: [AttendanceController],
  providers: [AttendanceService, AttendanceRepository, PoliciesGuard, AbilityFactory],
})
export class AttendanceModule {}
