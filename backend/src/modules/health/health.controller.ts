import { Controller, Get, Inject, Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { appConfig } from '../../shared/config/env.config';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    @Inject(appConfig.KEY)
    private readonly config: ConfigType<typeof appConfig>,
  ) {}

  @Get()
  check() {
    this.logger.log('Healthcheck solicitado');

    return {
      status: 'ok',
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
