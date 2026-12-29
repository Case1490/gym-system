import { Module } from '@nestjs/common';

import { PoliciesGuard } from '../../common/guards/policies.guard';
import { StorageModule } from '../../infra/storage/storage.module';
import { AbilityFactory } from '../auth/ability/ability.factory';

import { MembersController } from './members.controller';
import { MembersRepository } from './members.repository';
import { MembersService } from './members.service';

@Module({
  imports: [StorageModule],
  controllers: [MembersController],
  providers: [MembersService, MembersRepository, PoliciesGuard, AbilityFactory],
})
export class MembersModule {}
