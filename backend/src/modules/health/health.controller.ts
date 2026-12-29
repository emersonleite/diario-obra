import {
  Controller,
  Get,
  Inject,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { appConfig } from '../../shared/config/env.config';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    @Inject(appConfig.KEY)
    private readonly config: ConfigType<typeof appConfig>,
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Verifica saúde da API e conexão com o RDS PostgreSQL' })
  async check() {
    this.logger.log('Healthcheck solicitado');

    try {
      await this.dataSource.query('SELECT 1');
    } catch (error) {
      this.logger.error({ error }, 'Falha ao conectar no RDS PostgreSQL');
      throw new ServiceUnavailableException('Database connection failed');
    }

    return {
      status: 'ok',
      database: 'up',
      timestamp: new Date().toISOString(),
      environment: this.config.nodeEnv,
      services: {
        awsEndpointUrl: this.config.aws.endpointUrl,
        awsRegion: this.config.aws.region,
        rdsHost: this.config.rds.host,
        rdsPort: this.config.rds.port,
        rdsDatabase: this.config.rds.database,
        sqsIncidentsQueueUrl: this.config.sqs.incidentsQueueUrl,
        s3EvidencesBucket: this.config.s3.evidencesBucket,
      },
    };
  }
}
