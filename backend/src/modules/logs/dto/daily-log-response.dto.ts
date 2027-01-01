import { ApiProperty } from '@nestjs/swagger';
import { WeatherCondition } from '../entities/daily-log.entity';

export class DailyLogResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  siteId!: string;

  @ApiProperty({ format: 'uuid' })
  stageId!: string;

  @ApiProperty({ example: 'Fundação' })
  stageName!: string;

  @ApiProperty({ format: 'uuid' })
  authorId!: string;

  @ApiProperty({ example: 'Mestre de Obra' })
  authorName!: string;

  @ApiProperty({ example: '2026-12-30', format: 'date' })
  date!: string;

  @ApiProperty({ enum: WeatherCondition })
  weather!: WeatherCondition;

  @ApiProperty({ example: 12 })
  workforceCount!: number;

  @ApiProperty({ example: 15 })
  progressDelta!: number;

  @ApiProperty({ example: 'Concretagem concluída.' })
  notes!: string;

  @ApiProperty()
  createdAt!: Date;
}
