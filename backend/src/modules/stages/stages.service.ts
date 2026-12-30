import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  EntityManager,
  OptimisticLockVersionMismatchError,
  Repository,
} from "typeorm";
import { ConstructionSite } from "../sites/entities/construction-site.entity";
import { CreateStageDto } from "./dto/create-stage.dto";
import { StageResponseDto } from "./dto/stage-response.dto";
import { WorkStage } from "./entities/work-stage.entity";

@Injectable()
export class StagesService {
  private readonly logger = new Logger(StagesService.name);

  constructor(
    @InjectRepository(WorkStage)
    private readonly stagesRepository: Repository<WorkStage>,
    @InjectRepository(ConstructionSite)
    private readonly sitesRepository: Repository<ConstructionSite>,
  ) {}

  async create(siteId: string, dto: CreateStageDto): Promise<StageResponseDto> {
    await this.ensureSiteExists(siteId);

    const existingStages = await this.stagesRepository.find({
      where: { siteId },
    });
    const currentPlannedSum = existingStages.reduce(
      (sum, stage) => sum + stage.plannedPercentage,
      0,
    );

    if (currentPlannedSum + dto.plannedPercentage > 100) {
      throw new BadRequestException(
        `Total planned percentage cannot exceed 100% (current: ${currentPlannedSum}%, requested: ${dto.plannedPercentage}%)`,
      );
    }

    const stage = this.stagesRepository.create({
      siteId,
      name: dto.name.trim(),
      plannedPercentage: dto.plannedPercentage,
      completedPercentage: 0,
    });

    const saved = await this.stagesRepository.save(stage);
    this.logger.log({ siteId, stageId: saved.id }, "Etapa criada");
    return this.toResponse(saved);
  }

  async findAllBySite(siteId: string): Promise<StageResponseDto[]> {
    await this.ensureSiteExists(siteId);

    const stages = await this.stagesRepository.find({
      where: { siteId },
      order: { createdAt: "ASC" },
    });
    return stages.map((stage) => this.toResponse(stage));
  }

  async incrementProgress(
    stageId: string,
    progressDelta: number,
    expectedVersion?: number,
    manager?: EntityManager,
  ): Promise<WorkStage> {
    const repo = manager
      ? manager.getRepository(WorkStage)
      : this.stagesRepository;

    const stage = await repo.findOne({ where: { id: stageId } });
    if (!stage) {
      throw new NotFoundException(`Work stage ${stageId} not found`);
    }

    if (expectedVersion !== undefined && stage.version !== expectedVersion) {
      throw new ConflictException(
        `Work stage ${stageId} was modified by another user`,
      );
    }

    const nextCompleted = Number(
      (stage.completedPercentage + progressDelta).toFixed(2),
    );
    if (nextCompleted > 100) {
      throw new BadRequestException(
        `Stage completed percentage cannot exceed 100% (current: ${stage.completedPercentage}%, delta: ${progressDelta}%)`,
      );
    }

    stage.completedPercentage = nextCompleted;

    try {
      return await repo.save(stage);
    } catch (error) {
      if (error instanceof OptimisticLockVersionMismatchError) {
        throw new ConflictException(
          `Work stage ${stageId} was modified concurrently`,
        );
      }
      throw error;
    }
  }

  private async ensureSiteExists(siteId: string): Promise<void> {
    const exists = await this.sitesRepository.existsBy({ id: siteId });
    if (!exists) {
      throw new NotFoundException(`Construction site ${siteId} not found`);
    }
  }

  private toResponse(stage: WorkStage): StageResponseDto {
    return {
      id: stage.id,
      siteId: stage.siteId,
      name: stage.name,
      plannedPercentage: stage.plannedPercentage,
      completedPercentage: stage.completedPercentage,
      version: stage.version,
      createdAt: stage.createdAt,
      updatedAt: stage.updatedAt,
    };
  }
}
