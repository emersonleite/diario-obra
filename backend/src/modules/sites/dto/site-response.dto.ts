import { ApiProperty } from '@nestjs/swagger';
import { SiteStatus } from '../entities/construction-site.entity';

export class SiteResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Residencial Parque das Flores' })
  name!: string;

  @ApiProperty({ example: 'Av. Paulista, 1000 - São Paulo/SP' })
  location!: string;

  @ApiProperty({ enum: SiteStatus })
  status!: SiteStatus;

  @ApiProperty({ example: '2027-06-30', format: 'date' })
  expectedEndDate!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class PaginatedSitesResponseDto {
  @ApiProperty({ type: [SiteResponseDto] })
  items!: SiteResponseDto[];

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 10 })
  limit!: number;
}
