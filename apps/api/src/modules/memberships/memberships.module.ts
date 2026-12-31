import { Module } from '@nestjs/common';

import { PoliciesGuard } from '../../common/guards/policies.guard';
import { AbilityFactory } from '../auth/ability/ability.factory';

import { MembershipsController } from './memberships.controller';
import { MembershipsRepository } from './memberships.repository';
import { MembershipsService } from './memberships.service';

@Module({
  controllers: [MembershipsController],
  providers: [MembershipsService, MembershipsRepository, PoliciesGuard, AbilityFactory],
})
export class MembershipsModule {}
