import { randomUUID } from 'node:crypto';

import type {
  CreateMemberRequest,
  MemberResponse,
  Role,
  UpdateMemberRequest,
} from '@gymcore/contracts';
import { Injectable } from '@nestjs/common';
import QRCode from 'qrcode';

import type { PaginatedResult } from '../../common/pagination/paginate';
import type { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';
import { StorageService } from '../../infra/storage/storage.service';
import { AbilityFactory } from '../auth/ability/ability.factory';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

import { toMemberResponse } from './domain/member-mapper';
import { extensionFromPhotoMimeType, isAllowedPhotoMimeType } from './domain/member-photo';
import {
  MemberDocumentTakenDomainError,
  MemberNotFoundDomainError,
  MemberPhotoInvalidTypeDomainError,
} from './domain/member.errors';
import { parseMembershipStatusFilter } from './domain/membership-status-filter';
import { isUniqueConstraintViolation, MembersRepository } from './members.repository';

export interface MemberPhotoFile {
  buffer: Buffer;
  mimetype: string;
}

@Injectable()
export class MembersService {
  constructor(
    private readonly repository: MembersRepository,
    private readonly storage: StorageService,
    private readonly abilityFactory: AbilityFactory,
  ) {}

  async list(
    user: AuthenticatedUser,
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<MemberResponse>> {
    const membershipStatus = parseMembershipStatusFilter(query.filters?.membershipStatus);

    const result = await this.repository.paginate({
      page: query.page,
      pageSize: query.pageSize,
      q: query.q,
      membershipStatus,
    });

    const canReadMedicalRecord = this.canReadMedicalRecord(user);

    return {
      ...result,
      data: result.data.map((member) => toMemberResponse(member, { canReadMedicalRecord })),
    };
  }

  async findOne(user: AuthenticatedUser, id: string): Promise<MemberResponse> {
    const member = await this.repository.findById(id);
    if (!member) {
      throw new MemberNotFoundDomainError();
    }

    return toMemberResponse(member, { canReadMedicalRecord: this.canReadMedicalRecord(user) });
  }

  async create(user: AuthenticatedUser, input: CreateMemberRequest): Promise<MemberResponse> {
    const existing = await this.repository.findByDocumentId(input.documentId);
    if (existing) {
      throw new MemberDocumentTakenDomainError();
    }

    const id = randomUUID();
    const qrCode = await this.generateAndStoreQrCode(id);

    try {
      const member = await this.repository.create({
        id,
        documentId: input.documentId,
        fullName: input.fullName,
        email: input.email ?? null,
        phone: input.phone ?? null,
        birthDate: input.birthDate ? new Date(input.birthDate) : null,
        address: input.address ?? null,
        emergencyContactName: input.emergencyContactName ?? null,
        emergencyContactPhone: input.emergencyContactPhone ?? null,
        medicalNotes: input.medicalNotes ?? null,
        qrCode,
      });

      return toMemberResponse(member, { canReadMedicalRecord: this.canReadMedicalRecord(user) });
    } catch (error) {
      if (isUniqueConstraintViolation(error, 'documentId')) {
        throw new MemberDocumentTakenDomainError();
      }
      throw error;
    }
  }

  async update(
    user: AuthenticatedUser,
    id: string,
    input: UpdateMemberRequest,
  ): Promise<MemberResponse> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new MemberNotFoundDomainError();
    }

    if (input.documentId && input.documentId !== existing.documentId) {
      const duplicate = await this.repository.findByDocumentId(input.documentId);
      if (duplicate) {
        throw new MemberDocumentTakenDomainError();
      }
    }

    try {
      const member = await this.repository.update(id, {
        ...(input.documentId !== undefined ? { documentId: input.documentId } : {}),
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.birthDate !== undefined ? { birthDate: new Date(input.birthDate) } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        ...(input.emergencyContactName !== undefined
          ? { emergencyContactName: input.emergencyContactName }
          : {}),
        ...(input.emergencyContactPhone !== undefined
          ? { emergencyContactPhone: input.emergencyContactPhone }
          : {}),
        ...(input.medicalNotes !== undefined ? { medicalNotes: input.medicalNotes } : {}),
      });

      return toMemberResponse(member, { canReadMedicalRecord: this.canReadMedicalRecord(user) });
    } catch (error) {
      if (isUniqueConstraintViolation(error, 'documentId')) {
        throw new MemberDocumentTakenDomainError();
      }
      throw error;
    }
  }

  async remove(id: string): Promise<{ id: string }> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new MemberNotFoundDomainError();
    }

    const member = await this.repository.softDelete(id);
    return { id: member.id };
  }

  async uploadPhoto(
    user: AuthenticatedUser,
    id: string,
    file: MemberPhotoFile,
  ): Promise<MemberResponse> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new MemberNotFoundDomainError();
    }

    if (!isAllowedPhotoMimeType(file.mimetype)) {
      throw new MemberPhotoInvalidTypeDomainError();
    }

    const extension = extensionFromPhotoMimeType(file.mimetype);
    const key = `members/${id}/photo.${extension}`;
    await this.storage.upload(key, file.buffer, file.mimetype);
    const photoUrl = this.storage.getUrl(key);

    const member = await this.repository.update(id, { photoUrl });
    return toMemberResponse(member, { canReadMedicalRecord: this.canReadMedicalRecord(user) });
  }

  private async generateAndStoreQrCode(memberId: string): Promise<string> {
    const qrBuffer: Buffer = await QRCode.toBuffer(memberId, { type: 'png' });
    const key = `members/${memberId}/qr.png`;
    await this.storage.upload(key, qrBuffer, 'image/png');
    return this.storage.getUrl(key);
  }

  private canReadMedicalRecord(user: AuthenticatedUser): boolean {
    // JwtStrategy issues role from a token whose payload was signed from a validated Role; narrowed here from string.
    const ability = this.abilityFactory.createForRole(user.role as Role);
    return ability.can('read', 'MedicalRecord');
  }
}
