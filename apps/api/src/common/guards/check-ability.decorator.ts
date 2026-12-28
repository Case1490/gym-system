import type { PermissionRule } from '@gymcore/contracts';
import { SetMetadata } from '@nestjs/common';

export const CHECK_ABILITY_KEY = 'check_ability';

export const CheckAbility = (...requirements: PermissionRule[]): MethodDecorator & ClassDecorator =>
  SetMetadata(CHECK_ABILITY_KEY, requirements);
