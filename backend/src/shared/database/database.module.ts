import { Module } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { appConfig } from '../config/env.config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [appConfig.KEY],
      useFactory: (config: ConfigType<typeof appConfig>) => ({
        type: 'postgres',
        host: config.rds.host,
        port: config.rds.port,
        username: config.rds.username,
        password: config.rds.password,
        database: config.rds.database,
        synchronize: false,
        autoLoadEntities: true,
        logging: config.nodeEnv === 'development',
        migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
      }),
    }),
  ],
})
export class DatabaseModule {}
