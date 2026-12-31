import { ApiProperty } from '@nestjs/swagger';

import { AttendanceResponseDto } from './attendance-response.dto';

export class AttendanceListMetaDto {
  @ApiProperty()
  page!: number;

  @ApiProperty()
  pageSize!: number;

  @ApiProperty()
  total!: number;

  @ApiProperty()
  totalPages!: number;
}

export class AttendanceListResponseDto {
  @ApiProperty({ type: [AttendanceResponseDto] })
  data!: AttendanceResponseDto[];

  @ApiProperty({ type: AttendanceListMetaDto })
  meta!: AttendanceListMetaDto;
}
