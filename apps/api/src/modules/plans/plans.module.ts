import { Module } from '@nestjs/common';

import { PoliciesGuard } from '../../common/guards/policies.guard';
import { AbilityFactory } from '../auth/ability/ability.factory';

import { PlansController } from './plans.controller';
import { PlansRepository } from './plans.repository';
import { PlansService } from './plans.service';

@Module({
  controllers: [PlansController],
  providers: [PlansService, PlansRepository, PoliciesGuard, AbilityFactory],
})
export class PlansModule {}
