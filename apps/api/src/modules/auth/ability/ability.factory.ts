import type { MongoAbility } from '@casl/ability';
import { AbilityBuilder, createMongoAbility } from '@casl/ability';
import type { Action, Role, Subject } from '@gymcore/contracts';
import { PERMISSION_MATRIX } from '@gymcore/contracts';
import { Injectable } from '@nestjs/common';

export type AppAbility = MongoAbility<[Action, Subject]>;

@Injectable()
export class AbilityFactory {
  createForRole(role: Role): AppAbility {
    const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

    for (const rule of PERMISSION_MATRIX[role]) {
      can(rule.action, rule.subject);
    }

    return build();
  }
}
