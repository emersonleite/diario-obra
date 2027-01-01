import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ConstructionSite } from '../sites/entities/construction-site.entity';
import { StagesModule } from '../stages/stages.module';
import { DailyLog } from './entities/daily-log.entity';
import { LogsController } from './logs.controller';
import { LogsService } from './logs.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([DailyLog, ConstructionSite]),
    AuthModule,
    StagesModule,
  ],
  controllers: [LogsController],
  providers: [LogsService],
  exports: [LogsService, TypeOrmModule],
})
export class LogsModule {}
