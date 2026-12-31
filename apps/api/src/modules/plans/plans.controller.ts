import type { PlanResponse } from '@gymcore/contracts';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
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

import { CreatePlanDto } from './dto/create-plan.dto';
import { PlanListResponseDto } from './dto/plan-list-response.dto';
import { PlanResponseDto } from './dto/plan-response.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { PlansService } from './plans.service';

@ApiTags('plans')
@ApiBearerAuth()
@Controller('plans')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get()
  @CheckAbility({ action: 'read', subject: 'Plan' })
  @ApiOperation({ summary: 'Lista paginada de planes' })
  @ApiOkResponse({ type: PlanListResponseDto })
  list(@Query() query: PaginationQueryDto): Promise<PaginatedResult<PlanResponse>> {
    return this.plansService.list(query);
  }

  @Get(':id')
  @CheckAbility({ action: 'read', subject: 'Plan' })
  @ApiOperation({ summary: 'Detalle de un plan' })
  @ApiOkResponse({ type: PlanResponseDto })
  findOne(@Param('id') id: string): Promise<PlanResponse> {
    return this.plansService.findOne(id);
  }

  @Post()
  @CheckAbility({ action: 'create', subject: 'Plan' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'CREATE', entityType: 'Plan' })
  @ApiOperation({ summary: 'Crea un plan' })
  @ApiOkResponse({ type: PlanResponseDto })
  create(@Body() dto: CreatePlanDto): Promise<PlanResponse> {
    return this.plansService.create(dto);
  }

  @Patch(':id')
  @CheckAbility({ action: 'update', subject: 'Plan' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'UPDATE', entityType: 'Plan' })
  @ApiOperation({ summary: 'Actualiza un plan (no altera membresias ya vendidas)' })
  @ApiOkResponse({ type: PlanResponseDto })
  update(@Param('id') id: string, @Body() dto: UpdatePlanDto): Promise<PlanResponse> {
    return this.plansService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(200)
  @CheckAbility({ action: 'delete', subject: 'Plan' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'DELETE', entityType: 'Plan' })
  @ApiOperation({ summary: 'Borrado logico de un plan (falla si esta en uso)' })
  remove(@Param('id') id: string): Promise<{ id: string }> {
    return this.plansService.remove(id);
  }
}
