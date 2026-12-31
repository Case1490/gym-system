import { ApiProperty } from '@nestjs/swagger';

import { MembershipResponseDto } from './membership-response.dto';

export class MembershipListMetaDto {
  @ApiProperty()
  page!: number;

  @ApiProperty()
  pageSize!: number;

  @ApiProperty()
  total!: number;

  @ApiProperty()
  totalPages!: number;
}

export class MembershipListResponseDto {
  @ApiProperty({ type: [MembershipResponseDto] })
  data!: MembershipResponseDto[];

  @ApiProperty({ type: MembershipListMetaDto })
  meta!: MembershipListMetaDto;
}
