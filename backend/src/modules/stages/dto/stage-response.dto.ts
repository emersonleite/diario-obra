import { ApiProperty } from '@nestjs/swagger';

export class StageResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  siteId!: string;

  @ApiProperty({ example: 'Fundação' })
  name!: string;

  @ApiProperty({ example: 25 })
  plannedPercentage!: number;

  @ApiProperty({ example: 0 })
  completedPercentage!: number;

  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
