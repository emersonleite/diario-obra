import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { LogsModule } from './modules/logs/logs.module';
import { SitesModule } from './modules/sites/sites.module';
import { StagesModule } from './modules/stages/stages.module';
import { appConfig } from './shared/config/env.config';
import { DatabaseModule } from './shared/database/database.module';
import { CorrelationIdMiddleware } from './shared/observability/correlation-id.middleware';
import { AppLoggerModule } from './shared/observability/logger.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
    }),
    AppLoggerModule,
    DatabaseModule,
    AuthModule,
    SitesModule,
    StagesModule,
    LogsModule,
    HealthModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
