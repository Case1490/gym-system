import type { PermissionRule, Role } from '@gymcore/contracts';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { AbilityFactory } from '../../modules/auth/ability/ability.factory';
import type { AuthenticatedUser } from '../../modules/auth/strategies/jwt.strategy';
import { ForbiddenDomainError, UnauthorizedDomainError } from '../errors/http-domain-errors';

import { CHECK_ABILITY_KEY } from './check-ability.decorator';

interface RequestWithUser {
  user?: AuthenticatedUser;
}

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly abilityFactory: AbilityFactory,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requirements = this.reflector.getAllAndOverride<PermissionRule[] | undefined>(
      CHECK_ABILITY_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requirements || requirements.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedDomainError('UNAUTHORIZED', 'No autenticado');
    }

    // JwtStrategy issues role from a token whose payload was signed from a validated Role; narrowed here from string.
    const ability = this.abilityFactory.createForRole(user.role as Role);

    for (const requirement of requirements) {
      if (ability.cannot(requirement.action, requirement.subject)) {
        throw new ForbiddenDomainError('FORBIDDEN_RESOURCE', 'No tienes permiso para esta accion');
      }
    }

    return true;
  }
}
