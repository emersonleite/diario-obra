import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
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
import { CreateSiteDto } from './dto/create-site.dto';
import { ListSitesQueryDto } from './dto/list-sites-query.dto';
import {
  PaginatedSitesResponseDto,
  SiteResponseDto,
} from './dto/site-response.dto';
import { UpdateSiteStatusDto } from './dto/update-site-status.dto';
import { SitesService } from './sites.service';

@ApiTags('Sites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Cria uma nova obra (restrito a ADMIN)' })
  @ApiCreatedResponse({ type: SiteResponseDto })
  @ApiForbiddenResponse({ description: 'Insufficient role permissions' })
  create(@Body() dto: CreateSiteDto): Promise<SiteResponseDto> {
    return this.sitesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista obras com paginação simples' })
  @ApiOkResponse({ type: PaginatedSitesResponseDto })
  findAll(
    @Query() query: ListSitesQueryDto,
  ): Promise<PaginatedSitesResponseDto> {
    return this.sitesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalha uma obra específica' })
  @ApiOkResponse({ type: SiteResponseDto })
  @ApiNotFoundResponse({ description: 'Construction site not found' })
  findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<SiteResponseDto> {
    return this.sitesService.findOne(id);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Atualiza o status da obra (transição unidirecional, restrito a ADMIN)',
  })
  @ApiOkResponse({ type: SiteResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid status transition' })
  @ApiForbiddenResponse({ description: 'Insufficient role permissions' })
  @ApiNotFoundResponse({ description: 'Construction site not found' })
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateSiteStatusDto,
  ): Promise<SiteResponseDto> {
    return this.sitesService.updateStatus(id, dto);
  }
}
