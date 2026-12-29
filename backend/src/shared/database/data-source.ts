import 'dotenv/config';
import { join } from 'path';
import { DataSource, DataSourceOptions } from 'typeorm';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.RDS_HOST ?? 'floci',
  port: Number(process.env.RDS_PORT ?? 7001),
  username: process.env.RDS_USER ?? 'postgres',
  password: process.env.RDS_PASSWORD ?? 'postgres',
  database: process.env.RDS_DB ?? 'daily_log_db',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  entities: [join(__dirname, '..', '..', '**', '*.orm-entity{.ts,.js}'), join(__dirname, '..', '..', '**', '*.entity{.ts,.js}')],
  migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
};

export const AppDataSource = new DataSource(dataSourceOptions);
