import type { MembershipResponse } from '@gymcore/contracts';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Audit } from '../../common/audit/audit.decorator';
import { AuditInterceptor } from '../../common/audit/audit.interceptor';
import { CheckAbility } from '../../common/guards/check-ability.decorator';
import { PoliciesGuard } from '../../common/guards/policies.guard';
import type { PaginatedResult } from '../../common/pagination/paginate';
import { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { FreezeMembershipDto } from './dto/freeze-membership.dto';
import { MembershipListResponseDto } from './dto/membership-list-response.dto';
import { MembershipResponseDto } from './dto/membership-response.dto';
import { SellMembershipDto } from './dto/sell-membership.dto';
import { MembershipsService } from './memberships.service';

@ApiTags('memberships')
@ApiBearerAuth()
@Controller('memberships')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Get()
  @CheckAbility({ action: 'read', subject: 'Membership' })
  @ApiOperation({ summary: 'Historial paginado de membresias' })
  @ApiOkResponse({ type: MembershipListResponseDto })
  list(@Query() query: PaginationQueryDto): Promise<PaginatedResult<MembershipResponse>> {
    return this.membershipsService.list(query);
  }

  @Get('member/:memberId/current')
  @CheckAbility({ action: 'read', subject: 'Membership' })
  @ApiOperation({ summary: 'Membresia vigente de un socio con su estado derivado' })
  @ApiOkResponse({ type: MembershipResponseDto })
  findCurrentForMember(@Param('memberId') memberId: string): Promise<MembershipResponse> {
    return this.membershipsService.findCurrentForMember(memberId);
  }

  @Post()
  @CheckAbility({ action: 'create', subject: 'Membership' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'CREATE', entityType: 'Membership' })
  @ApiOperation({
    summary: 'Vende una membresia (precio y vigencia quedan congelados al momento de la venta)',
  })
  @ApiOkResponse({ type: MembershipResponseDto })
  sell(@Body() dto: SellMembershipDto): Promise<MembershipResponse> {
    return this.membershipsService.sell(dto);
  }

  @Post(':id/renew')
  @CheckAbility({ action: 'update', subject: 'Membership' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'UPDATE', entityType: 'Membership' })
  @ApiOperation({ summary: 'Renueva una membresia (encadena desde endDate si aun no vencio)' })
  @ApiOkResponse({ type: MembershipResponseDto })
  renew(@Param('id') id: string): Promise<MembershipResponse> {
    return this.membershipsService.renew(id);
  }

  @Post(':id/freeze')
  @HttpCode(200)
  @CheckAbility({ action: 'update', subject: 'Membership' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'UPDATE', entityType: 'Membership' })
  @ApiOperation({ summary: 'Congela una membresia, extendiendo endDate los dias solicitados' })
  @ApiOkResponse({ type: MembershipResponseDto })
  freeze(@Param('id') id: string, @Body() dto: FreezeMembershipDto): Promise<MembershipResponse> {
    return this.membershipsService.freeze(id, dto);
  }

  @Post(':id/reactivate')
  @HttpCode(200)
  @CheckAbility({ action: 'update', subject: 'Membership' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'UPDATE', entityType: 'Membership' })
  @ApiOperation({
    summary: 'Reactiva una membresia congelada (vuelve a estado derivado por fecha)',
  })
  @ApiOkResponse({ type: MembershipResponseDto })
  reactivate(@Param('id') id: string): Promise<MembershipResponse> {
    return this.membershipsService.reactivate(id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @CheckAbility({ action: 'update', subject: 'Membership' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'UPDATE', entityType: 'Membership' })
  @ApiOperation({ summary: 'Cancela una membresia (no la borra logicamente)' })
  @ApiOkResponse({ type: MembershipResponseDto })
  cancel(@Param('id') id: string): Promise<MembershipResponse> {
    return this.membershipsService.cancel(id);
  }
}
