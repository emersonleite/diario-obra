import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateSiteDto {
  @ApiProperty({ example: 'Residencial Parque das Flores' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  name!: string;

  @ApiProperty({ example: 'Av. Paulista, 1000 - São Paulo/SP' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(240)
  location!: string;

  @ApiProperty({ example: '2027-06-30', format: 'date' })
  @IsDateString()
  expectedEndDate!: string;
}
