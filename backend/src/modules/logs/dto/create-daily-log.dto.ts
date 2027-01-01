import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { WeatherCondition } from '../entities/daily-log.entity';

export class CreateDailyLogDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  stageId!: string;

  @ApiProperty({ example: '2026-12-30', format: 'date' })
  @IsDateString()
  date!: string;

  @ApiProperty({ enum: WeatherCondition, example: WeatherCondition.SUNNY })
  @IsEnum(WeatherCondition)
  weather!: WeatherCondition;

  @ApiProperty({ example: 12, minimum: 1 })
  @IsInt()
  @Min(1)
  workforceCount!: number;

  @ApiProperty({ example: 15, minimum: 0.01, maximum: 100 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  progressDelta!: number;

  @ApiPropertyOptional({ example: 'Concretagem das sapatas concluída sem intercorrências.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Versão esperada da etapa para controle de concorrência otimista',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  expectedStageVersion?: number;
}
