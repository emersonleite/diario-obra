import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ConstructionSite } from '../sites/entities/construction-site.entity';
import { WorkStage } from './entities/work-stage.entity';
import { StagesController } from './stages.controller';
import { StagesService } from './stages.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkStage, ConstructionSite]),
    AuthModule,
  ],
  controllers: [StagesController],
  providers: [StagesService],
  exports: [StagesService, TypeOrmModule],
})
export class StagesModule {}
