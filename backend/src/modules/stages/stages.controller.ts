import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateStageDto } from './dto/create-stage.dto';
import { StageResponseDto } from './dto/stage-response.dto';
import { StagesService } from './stages.service';

@ApiTags('Stages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sites/:siteId/stages')
export class StagesController {
  constructor(private readonly stagesService: StagesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Cria uma etapa para a obra (restrito a ADMIN)' })
  @ApiCreatedResponse({ type: StageResponseDto })
  @ApiBadRequestResponse({ description: 'Total planned percentage exceeds 100%' })
  @ApiForbiddenResponse({ description: 'Insufficient role permissions' })
  @ApiNotFoundResponse({ description: 'Construction site not found' })
  create(
    @Param('siteId', new ParseUUIDPipe()) siteId: string,
    @Body() dto: CreateStageDto,
  ): Promise<StageResponseDto> {
    return this.stagesService.create(siteId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista as etapas de uma obra' })
  @ApiOkResponse({ type: [StageResponseDto] })
  @ApiNotFoundResponse({ description: 'Construction site not found' })
  findAll(
    @Param('siteId', new ParseUUIDPipe()) siteId: string,
  ): Promise<StageResponseDto[]> {
    return this.stagesService.findAllBySite(siteId);
  }
}
