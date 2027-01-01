import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateDailyLogsTable1798659827836 implements MigrationInterface {
    name = 'CreateDailyLogsTable1798659827836'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."weather_condition_enum" AS ENUM('SUNNY', 'CLOUDY', 'RAINY')`);
        await queryRunner.query(`CREATE TABLE "daily_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "site_id" uuid NOT NULL, "stage_id" uuid NOT NULL, "author_id" uuid NOT NULL, "date" date NOT NULL, "weather" "public"."weather_condition_enum" NOT NULL, "workforce_count" integer NOT NULL, "progress_delta" numeric(5,2) NOT NULL, "notes" text NOT NULL DEFAULT '', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_daily_logs_stage_date" UNIQUE ("stage_id", "date"), CONSTRAINT "PK_ea32d6160ba0b85cb14426c50b0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "daily_logs" ADD CONSTRAINT "FK_8219d76c88071a12e339610056b" FOREIGN KEY ("site_id") REFERENCES "construction_sites"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "daily_logs" ADD CONSTRAINT "FK_1639e0e7ccba200c7172376368c" FOREIGN KEY ("stage_id") REFERENCES "work_stages"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "daily_logs" ADD CONSTRAINT "FK_e657ba72aacf82f2e94d4c1bf5a" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "daily_logs" DROP CONSTRAINT "FK_e657ba72aacf82f2e94d4c1bf5a"`);
        await queryRunner.query(`ALTER TABLE "daily_logs" DROP CONSTRAINT "FK_1639e0e7ccba200c7172376368c"`);
        await queryRunner.query(`ALTER TABLE "daily_logs" DROP CONSTRAINT "FK_8219d76c88071a12e339610056b"`);
        await queryRunner.query(`DROP TABLE "daily_logs"`);
        await queryRunner.query(`DROP TYPE "public"."weather_condition_enum"`);
    }

}
