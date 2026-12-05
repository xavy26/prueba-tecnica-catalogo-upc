import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type ImportStatus = 'loaded' | 'warning' | 'duplicate' | 'rejected';

/** Staging: cada fila del CSV queda auditada tal como llegó, con su resultado. */
@Entity({ name: 'import_rows' })
export class ImportRow {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'line_number', type: 'int' })
  lineNumber!: number;

  @Column({ name: 'source_id', type: 'varchar', length: 50, nullable: true })
  sourceId!: string | null;

  @Column({ type: 'jsonb' })
  raw!: Record<string, unknown>;

  @Column({ type: 'varchar', length: 20 })
  status!: ImportStatus;

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ name: 'product_id', type: 'int', nullable: true })
  productId!: number | null;
}
