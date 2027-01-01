import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { ConstructionSite } from '../sites/entities/construction-site.entity';
import { WorkStage } from '../stages/entities/work-stage.entity';
import { StagesService } from '../stages/stages.service';
import { CreateDailyLogDto } from './dto/create-daily-log.dto';
import { DailyLogResponseDto } from './dto/daily-log-response.dto';
import { DailyLog } from './entities/daily-log.entity';

const PG_UNIQUE_VIOLATION = '23505';

@Injectable()
export class LogsService {
  private readonly logger = new Logger(LogsService.name);

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(DailyLog)
    private readonly logsRepository: Repository<DailyLog>,
    @InjectRepository(ConstructionSite)
    private readonly sitesRepository: Repository<ConstructionSite>,
    private readonly stagesService: StagesService,
  ) {}

  async create(
    siteId: string,
    authorId: string,
    dto: CreateDailyLogDto,
  ): Promise<DailyLogResponseDto> {
    await this.ensureSiteExists(siteId);

    const savedId = await this.dataSource.transaction(async (manager) => {
      const stageRepo = manager.getRepository(WorkStage);
      const logRepo = manager.getRepository(DailyLog);

      const stage = await stageRepo.findOne({
        where: { id: dto.stageId },
      });
      if (!stage) {
        throw new NotFoundException(`Work stage ${dto.stageId} not found`);
      }
      if (stage.siteId !== siteId) {
        throw new BadRequestException(
          `Work stage ${dto.stageId} does not belong to site ${siteId}`,
        );
      }

      const duplicate = await logRepo.findOne({
        where: { stageId: dto.stageId, date: dto.date },
      });
      if (duplicate) {
        throw new ConflictException(
          `A daily log already exists for stage ${dto.stageId} on ${dto.date}`,
        );
      }

      await this.stagesService.incrementProgress(
        dto.stageId,
        dto.progressDelta,
        dto.expectedStageVersion,
        manager,
      );

      const log = logRepo.create({
        siteId,
        stageId: dto.stageId,
        authorId,
        date: dto.date,
        weather: dto.weather,
        workforceCount: dto.workforceCount,
        progressDelta: dto.progressDelta,
        notes: dto.notes?.trim() ?? '',
      });

      try {
        const saved = await logRepo.save(log);
        return saved.id;
      } catch (error) {
        if (
          error instanceof QueryFailedError &&
          (error as QueryFailedError & { code?: string }).code ===
            PG_UNIQUE_VIOLATION
        ) {
          throw new ConflictException(
            `A daily log already exists for stage ${dto.stageId} on ${dto.date}`,
          );
        }
        throw error;
      }
    });

    const created = await this.logsRepository.findOne({
      where: { id: savedId },
      relations: { stage: true, author: true },
    });

    if (!created) {
      throw new NotFoundException(`Daily log ${savedId} not found`);
    }

    this.logger.log(
      { siteId, stageId: dto.stageId, logId: created.id },
      'Diário de obra registrado',
    );
    return this.toResponse(created);
  }

  async findAllBySite(siteId: string): Promise<DailyLogResponseDto[]> {
    await this.ensureSiteExists(siteId);

    const logs = await this.logsRepository.find({
      where: { siteId },
      relations: { stage: true, author: true },
      order: { date: 'DESC', createdAt: 'DESC' },
    });

    return logs.map((log) => this.toResponse(log));
  }

  private async ensureSiteExists(siteId: string): Promise<void> {
    const exists = await this.sitesRepository.existsBy({ id: siteId });
    if (!exists) {
      throw new NotFoundException(`Construction site ${siteId} not found`);
    }
  }

  private toResponse(log: DailyLog): DailyLogResponseDto {
    return {
      id: log.id,
      siteId: log.siteId,
      stageId: log.stageId,
      stageName: log.stage?.name ?? '',
      authorId: log.authorId,
      authorName: log.author?.name ?? '',
      date: log.date,
      weather: log.weather,
      workforceCount: log.workforceCount,
      progressDelta: log.progressDelta,
      notes: log.notes,
      createdAt: log.createdAt,
    };
  }
}
