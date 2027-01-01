import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ConstructionSite } from '../sites/entities/construction-site.entity';
import { WorkStage } from '../stages/entities/work-stage.entity';
import { StagesService } from '../stages/stages.service';
import { DailyLog, WeatherCondition } from './entities/daily-log.entity';
import { LogsService } from './logs.service';

describe('LogsService', () => {
  const siteId = '11111111-1111-1111-1111-111111111111';
  const stageId = '22222222-2222-2222-2222-222222222222';
  const authorId = '33333333-3333-3333-3333-333333333333';

  let service: LogsService;
  let stageRepoMock: { findOne: jest.Mock };
  let txLogRepoMock: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let logsRepositoryMock: { findOne: jest.Mock; find: jest.Mock };
  let sitesRepositoryMock: { existsBy: jest.Mock };
  let stagesServiceMock: { incrementProgress: jest.Mock };

  beforeEach(async () => {
    stageRepoMock = { findOne: jest.fn() };
    txLogRepoMock = {
      findOne: jest.fn(),
      create: jest.fn((data: unknown) => data),
      save: jest.fn(),
    };
    logsRepositoryMock = {
      findOne: jest.fn(),
      find: jest.fn(),
    };
    sitesRepositoryMock = {
      existsBy: jest.fn().mockResolvedValue(true),
    };
    stagesServiceMock = {
      incrementProgress: jest.fn(),
    };

    const managerMock = {
      getRepository: jest.fn((entity: unknown) => {
        if (entity === WorkStage) {
          return stageRepoMock;
        }
        if (entity === DailyLog) {
          return txLogRepoMock;
        }
        return null;
      }),
    };

    const dataSourceMock = {
      transaction: jest.fn((cb: (manager: typeof managerMock) => Promise<unknown>) =>
        cb(managerMock),
      ),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        LogsService,
        { provide: DataSource, useValue: dataSourceMock },
        { provide: getRepositoryToken(DailyLog), useValue: logsRepositoryMock },
        {
          provide: getRepositoryToken(ConstructionSite),
          useValue: sitesRepositoryMock,
        },
        { provide: StagesService, useValue: stagesServiceMock },
      ],
    }).compile();

    service = moduleRef.get(LogsService);
  });

  it('deve registrar diário e atualizar progresso da etapa na mesma transação', async () => {
    stageRepoMock.findOne.mockResolvedValue({
      id: stageId,
      siteId,
      completedPercentage: 30,
      version: 1,
    });
    txLogRepoMock.findOne.mockResolvedValue(null);
    stagesServiceMock.incrementProgress.mockResolvedValue({
      id: stageId,
      completedPercentage: 45,
      version: 2,
    });
    txLogRepoMock.save.mockResolvedValue({ id: 'log-1' });
    logsRepositoryMock.findOne.mockResolvedValue({
      id: 'log-1',
      siteId,
      stageId,
      authorId,
      date: '2026-12-30',
      weather: WeatherCondition.SUNNY,
      workforceCount: 10,
      progressDelta: 15,
      notes: 'Avanço normal',
      createdAt: new Date(),
      stage: { name: 'Fundação' },
      author: { name: 'Mestre de Obra' },
    });

    const result = await service.create(siteId, authorId, {
      stageId,
      date: '2026-12-30',
      weather: WeatherCondition.SUNNY,
      workforceCount: 10,
      progressDelta: 15,
      notes: 'Avanço normal',
      expectedStageVersion: 1,
    });

    expect(stagesServiceMock.incrementProgress).toHaveBeenCalledWith(
      stageId,
      15,
      1,
      expect.anything(),
    );
    expect(result.progressDelta).toBe(15);
    expect(result.stageName).toBe('Fundação');
  });

  it('deve bloquear quando avanço ultrapassar 100%', async () => {
    stageRepoMock.findOne.mockResolvedValue({
      id: stageId,
      siteId,
      completedPercentage: 90,
      version: 1,
    });
    txLogRepoMock.findOne.mockResolvedValue(null);
    stagesServiceMock.incrementProgress.mockRejectedValue(
      new BadRequestException('Stage completed percentage cannot exceed 100%'),
    );

    await expect(
      service.create(siteId, authorId, {
        stageId,
        date: '2026-12-30',
        weather: WeatherCondition.CLOUDY,
        workforceCount: 8,
        progressDelta: 20,
      }),
    ).rejects.toThrow(BadRequestException);
    expect(txLogRepoMock.save).not.toHaveBeenCalled();
  });

  it('deve retornar 409 Conflict se já existir diário para (stageId, date)', async () => {
    stageRepoMock.findOne.mockResolvedValue({
      id: stageId,
      siteId,
      completedPercentage: 20,
      version: 1,
    });
    txLogRepoMock.findOne.mockResolvedValue({ id: 'existing-log' });

    await expect(
      service.create(siteId, authorId, {
        stageId,
        date: '2026-12-30',
        weather: WeatherCondition.RAINY,
        workforceCount: 5,
        progressDelta: 10,
      }),
    ).rejects.toThrow(ConflictException);
    expect(stagesServiceMock.incrementProgress).not.toHaveBeenCalled();
  });

  it('deve propagar 409 Conflict em erro de concorrência otimista', async () => {
    stageRepoMock.findOne.mockResolvedValue({
      id: stageId,
      siteId,
      completedPercentage: 20,
      version: 2,
    });
    txLogRepoMock.findOne.mockResolvedValue(null);
    stagesServiceMock.incrementProgress.mockRejectedValue(
      new ConflictException('Work stage was modified by another user'),
    );

    await expect(
      service.create(siteId, authorId, {
        stageId,
        date: '2026-12-30',
        weather: WeatherCondition.SUNNY,
        workforceCount: 6,
        progressDelta: 10,
        expectedStageVersion: 1,
      }),
    ).rejects.toThrow(ConflictException);
    expect(txLogRepoMock.save).not.toHaveBeenCalled();
  });
});
