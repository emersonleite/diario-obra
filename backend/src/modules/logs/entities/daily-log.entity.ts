import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  ValueTransformer,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { ConstructionSite } from '../../sites/entities/construction-site.entity';
import { WorkStage } from '../../stages/entities/work-stage.entity';

export enum WeatherCondition {
  SUNNY = 'SUNNY',
  CLOUDY = 'CLOUDY',
  RAINY = 'RAINY',
}

const numericTransformer: ValueTransformer = {
  to: (value: number) => value,
  from: (value: string | number) => Number(value),
};

@Entity('daily_logs')
@Unique('UQ_daily_logs_stage_date', ['stageId', 'date'])
export class DailyLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'site_id', type: 'uuid' })
  siteId!: string;

  @ManyToOne(() => ConstructionSite, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site!: ConstructionSite;

  @Column({ name: 'stage_id', type: 'uuid' })
  stageId!: string;

  @ManyToOne(() => WorkStage, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stage_id' })
  stage!: WorkStage;

  @Column({ name: 'author_id', type: 'uuid' })
  authorId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'author_id' })
  author!: User;

  @Column({ type: 'date' })
  date!: string;

  @Column({
    type: 'enum',
    enum: WeatherCondition,
    enumName: 'weather_condition_enum',
  })
  weather!: WeatherCondition;

  @Column({ name: 'workforce_count', type: 'integer' })
  workforceCount!: number;

  @Column({
    name: 'progress_delta',
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: numericTransformer,
  })
  progressDelta!: number;

  @Column({ type: 'text', default: '' })
  notes!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
