import { ApiProperty } from '@nestjs/swagger';

import { MemberResponseDto } from './member-response.dto';

export class MemberListMetaDto {
  @ApiProperty()
  page!: number;

  @ApiProperty()
  pageSize!: number;

  @ApiProperty()
  total!: number;

  @ApiProperty()
  totalPages!: number;
}

export class MemberListResponseDto {
  @ApiProperty({ type: [MemberResponseDto] })
  data!: MemberResponseDto[];

  @ApiProperty({ type: MemberListMetaDto })
  meta!: MemberListMetaDto;
}
