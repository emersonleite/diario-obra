import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import {
  CORRELATION_ID_HEADER,
  RequestWithCorrelation,
} from './correlation-id.middleware';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        customProps: (req) => {
          const typedReq = req as RequestWithCorrelation;
          return {
            correlationId:
              typedReq.correlationId ?? typedReq.headers[CORRELATION_ID_HEADER],
          };
        },
        redact: ['req.headers.authorization'],
      },
    }),
  ],
  exports: [LoggerModule],
})
export class AppLoggerModule {}
