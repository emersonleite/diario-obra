import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateConstructionSitesTable1735495000000
  implements MigrationInterface
{
  name = 'CreateConstructionSitesTable1735495000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "site_status_enum" AS ENUM ('PLANNING', 'IN_PROGRESS', 'COMPLETED')`,
    );
    await queryRunner.query(`
      CREATE TABLE "construction_sites" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(160) NOT NULL,
        "location" character varying(240) NOT NULL,
        "status" "site_status_enum" NOT NULL DEFAULT 'PLANNING',
        "expected_end_date" date NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_construction_sites_id" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "construction_sites"`);
    await queryRunner.query(`DROP TYPE "site_status_enum"`);
  }
}
