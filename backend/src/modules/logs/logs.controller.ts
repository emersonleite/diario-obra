import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { CreateDailyLogDto } from './dto/create-daily-log.dto';
import { DailyLogResponseDto } from './dto/daily-log-response.dto';
import { LogsService } from './logs.service';

@ApiTags('Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sites/:siteId/logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.FIELD_USER)
  @ApiOperation({
    summary: 'Registra diário de obra e atualiza avanço da etapa atomicamente',
  })
  @ApiCreatedResponse({ type: DailyLogResponseDto })
  @ApiBadRequestResponse({
    description: 'Progress exceeds 100% or stage does not belong to site',
  })
  @ApiConflictResponse({
    description:
      'Duplicate daily log for (stageId, date) or optimistic concurrency conflict',
  })
  @ApiNotFoundResponse({ description: 'Site or stage not found' })
  create(
    @Param('siteId', new ParseUUIDPipe()) siteId: string,
    @Req() req: Request & { user: AuthenticatedUser },
    @Body() dto: CreateDailyLogDto,
  ): Promise<DailyLogResponseDto> {
    return this.logsService.create(siteId, req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista os diários de obra de uma obra' })
  @ApiOkResponse({ type: [DailyLogResponseDto] })
  @ApiNotFoundResponse({ description: 'Construction site not found' })
  findAll(
    @Param('siteId', new ParseUUIDPipe()) siteId: string,
  ): Promise<DailyLogResponseDto[]> {
    return this.logsService.findAllBySite(siteId);
  }
}
