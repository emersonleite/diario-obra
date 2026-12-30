import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateWorkStagesTable1798659135434 implements MigrationInterface {
    name = 'CreateWorkStagesTable1798659135434'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "work_stages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "site_id" uuid NOT NULL, "name" character varying(160) NOT NULL, "planned_percentage" numeric(5,2) NOT NULL, "completed_percentage" numeric(5,2) NOT NULL DEFAULT '0', "version" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_fb292f0879a66d96392c89d3976" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "work_stages" ADD CONSTRAINT "FK_1310d1b499dfc4e56d3fddedcd8" FOREIGN KEY ("site_id") REFERENCES "construction_sites"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "work_stages" DROP CONSTRAINT "FK_1310d1b499dfc4e56d3fddedcd8"`);
        await queryRunner.query(`DROP TABLE "work_stages"`);
    }

}
