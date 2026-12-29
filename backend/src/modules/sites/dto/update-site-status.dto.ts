import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { SiteStatus } from '../entities/construction-site.entity';

export class UpdateSiteStatusDto {
  @ApiProperty({ enum: SiteStatus, example: SiteStatus.IN_PROGRESS })
  @IsEnum(SiteStatus)
  status!: SiteStatus;
}
