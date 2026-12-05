import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE categories (
        code varchar(20) PRIMARY KEY,
        name varchar(100) NOT NULL
      )`);
    await q.query(`
      CREATE TABLE subcategories (
        code varchar(30) PRIMARY KEY,
        name varchar(100) NOT NULL,
        category_code varchar(20) NOT NULL REFERENCES categories(code) ON DELETE RESTRICT
      )`);
    await q.query(
      `CREATE INDEX idx_subcategories_category ON subcategories(category_code)`,
    );
    await q.query(`
      CREATE TABLE products (
        id serial PRIMARY KEY,
        upc_code bigint NOT NULL CONSTRAINT uq_products_upc UNIQUE
          CONSTRAINT ck_products_upc_12 CHECK (upc_code BETWEEN 0 AND 999999999999),
        upc_description varchar(255) NOT NULL DEFAULT '',
        subcategory_code varchar(30) NOT NULL REFERENCES subcategories(code) ON DELETE RESTRICT,
        date_added timestamptz NOT NULL,
        updated_date timestamptz NOT NULL,
        added_by varchar(100),
        modified_by varchar(100)
      )`);
    await q.query(
      `CREATE INDEX idx_products_subcategory ON products(subcategory_code)`,
    );
    await q.query(`
      CREATE TABLE users (
        id serial PRIMARY KEY,
        username varchar(150) NOT NULL UNIQUE,
        password varchar(100) NOT NULL,
        role varchar(20) NOT NULL CHECK (role IN ('admin','manager'))
      )`);
    await q.query(`
      CREATE TABLE import_rows (
        id serial PRIMARY KEY,
        line_number int NOT NULL,
        source_id varchar(50),
        raw jsonb NOT NULL,
        status varchar(20) NOT NULL,
        reason text,
        product_id int
      )`);
  }

  async down(q: QueryRunner): Promise<void> {
    for (const t of [
      'import_rows',
      'users',
      'products',
      'subcategories',
      'categories',
    ]) {
      await q.query(`DROP TABLE IF EXISTS ${t}`);
    }
  }
}
