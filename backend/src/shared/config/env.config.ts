import { registerAs } from '@nestjs/config';

export interface AppConfig {
  nodeEnv: string;
  port: number;
  jwt: {
    secret: string;
    expiresIn: string;
  };
  aws: {
    endpointUrl: string;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
  rds: {
    host: string;
    port: number;
    database: string;
    username: string;
    password: string;
  };
  sqs: {
    incidentsQueueUrl: string;
  };
  s3: {
    evidencesBucket: string;
  };
}

export const appConfig = registerAs(
  'app',
  (): AppConfig => ({
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 3001),
    jwt: {
      secret:
        process.env.JWT_SECRET ?? 'dev-daily-log-jwt-secret-change-in-prod',
      expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
    },
    aws: {
      endpointUrl: process.env.AWS_ENDPOINT_URL ?? 'http://floci:4566',
      region: process.env.AWS_REGION ?? 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'test',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'test',
    },
    rds: {
      host: process.env.RDS_HOST ?? 'floci',
      port: Number(process.env.RDS_PORT ?? 7001),
      database: process.env.RDS_DB ?? 'daily_log_db',
      username: process.env.RDS_USER ?? 'postgres',
      password: process.env.RDS_PASSWORD ?? 'postgres',
    },
    sqs: {
      incidentsQueueUrl:
        process.env.SQS_INCIDENTS_QUEUE_URL ??
        'http://floci:4566/000000000000/daily-log-critical-incidents-queue',
    },
    s3: {
      evidencesBucket:
        process.env.S3_EVIDENCES_BUCKET ?? 'daily-log-incident-evidences',
    },
  }),
);
