import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSiteDto } from './dto/create-site.dto';
import { ListSitesQueryDto } from './dto/list-sites-query.dto';
import { PaginatedSitesResponseDto, SiteResponseDto } from './dto/site-response.dto';
import { UpdateSiteStatusDto } from './dto/update-site-status.dto';
import { ConstructionSite, SiteStatus } from './entities/construction-site.entity';

const ALLOWED_STATUS_TRANSITIONS: Record<SiteStatus, SiteStatus[]> = {
  [SiteStatus.PLANNING]: [SiteStatus.IN_PROGRESS, SiteStatus.COMPLETED],
  [SiteStatus.IN_PROGRESS]: [SiteStatus.COMPLETED],
  [SiteStatus.COMPLETED]: [],
};

@Injectable()
export class SitesService {
  private readonly logger = new Logger(SitesService.name);

  constructor(
    @InjectRepository(ConstructionSite)
    private readonly sitesRepository: Repository<ConstructionSite>,
  ) {}

  async create(dto: CreateSiteDto): Promise<SiteResponseDto> {
    const site = this.sitesRepository.create({
      name: dto.name.trim(),
      location: dto.location.trim(),
      expectedEndDate: dto.expectedEndDate,
      status: SiteStatus.PLANNING,
    });

    const saved = await this.sitesRepository.save(site);
    this.logger.log({ siteId: saved.id }, 'Obra criada');
    return saved;
  }

  async findAll(query: ListSitesQueryDto): Promise<PaginatedSitesResponseDto> {
    const { page, limit } = query;
    const [items, total] = await this.sitesRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit };
  }

  async findOne(id: string): Promise<SiteResponseDto> {
    const site = await this.sitesRepository.findOne({ where: { id } });
    if (!site) {
      throw new NotFoundException(`Construction site ${id} not found`);
    }
    return site;
  }

  async updateStatus(
    id: string,
    dto: UpdateSiteStatusDto,
  ): Promise<SiteResponseDto> {
    const site = await this.sitesRepository.findOne({ where: { id } });
    if (!site) {
      throw new NotFoundException(`Construction site ${id} not found`);
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[site.status];
    if (!allowedNext.includes(dto.status)) {
      throw new BadRequestException(
        `Invalid status transition from ${site.status} to ${dto.status}`,
      );
    }

    site.status = dto.status;
    const updated = await this.sitesRepository.save(site);
    this.logger.log(
      { siteId: updated.id, status: updated.status },
      'Status da obra atualizado',
    );
    return updated;
  }
}
