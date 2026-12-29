import type { MemberResponse } from '@gymcore/contracts';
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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Audit } from '../../common/audit/audit.decorator';
import { AuditInterceptor } from '../../common/audit/audit.interceptor';
import { CheckAbility } from '../../common/guards/check-ability.decorator';
import { PoliciesGuard } from '../../common/guards/policies.guard';
import type { PaginatedResult } from '../../common/pagination/paginate';
import { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

import { CreateMemberDto } from './dto/create-member.dto';
import { MemberListResponseDto } from './dto/member-list-response.dto';
import { MemberResponseDto } from './dto/member-response.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { MembersService } from './members.service';

@ApiTags('members')
@ApiBearerAuth()
@Controller('members')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get()
  @CheckAbility({ action: 'read', subject: 'Member' })
  @ApiOperation({ summary: 'Lista paginada de socios' })
  @ApiOkResponse({ type: MemberListResponseDto })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResult<MemberResponse>> {
    return this.membersService.list(user, query);
  }

  @Get(':id')
  @CheckAbility({ action: 'read', subject: 'Member' })
  @ApiOperation({ summary: 'Detalle de un socio' })
  @ApiOkResponse({ type: MemberResponseDto })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<MemberResponse> {
    return this.membersService.findOne(user, id);
  }

  @Post()
  @CheckAbility({ action: 'create', subject: 'Member' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'CREATE', entityType: 'Member' })
  @ApiOperation({ summary: 'Crea un socio (genera QR)' })
  @ApiOkResponse({ type: MemberResponseDto })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMemberDto,
  ): Promise<MemberResponse> {
    return this.membersService.create(user, dto);
  }

  @Patch(':id')
  @CheckAbility({ action: 'update', subject: 'Member' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'UPDATE', entityType: 'Member' })
  @ApiOperation({ summary: 'Actualiza un socio' })
  @ApiOkResponse({ type: MemberResponseDto })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateMemberDto,
  ): Promise<MemberResponse> {
    return this.membersService.update(user, id, dto);
  }

  @Delete(':id')
  @HttpCode(200)
  @CheckAbility({ action: 'delete', subject: 'Member' })
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'DELETE', entityType: 'Member' })
  @ApiOperation({ summary: 'Borrado logico de un socio' })
  remove(@Param('id') id: string): Promise<{ id: string }> {
    return this.membersService.remove(id);
  }

  @Post(':id/photo')
  @CheckAbility({ action: 'update', subject: 'Member' })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } },
  })
  @ApiOperation({ summary: 'Sube la foto del socio a MinIO' })
  @ApiOkResponse({ type: MemberResponseDto })
  uploadPhoto(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<MemberResponse> {
    return this.membersService.uploadPhoto(user, id, {
      buffer: file.buffer,
      mimetype: file.mimetype,
    });
  }
}
