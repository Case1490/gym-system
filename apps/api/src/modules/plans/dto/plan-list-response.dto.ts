import { ApiProperty } from '@nestjs/swagger';

import { PlanResponseDto } from './plan-response.dto';

export class PlanListMetaDto {
  @ApiProperty()
  page!: number;

  @ApiProperty()
  pageSize!: number;

  @ApiProperty()
  total!: number;

  @ApiProperty()
  totalPages!: number;
}

export class PlanListResponseDto {
  @ApiProperty({ type: [PlanResponseDto] })
  data!: PlanResponseDto[];

  @ApiProperty({ type: PlanListMetaDto })
  meta!: PlanListMetaDto;
}
