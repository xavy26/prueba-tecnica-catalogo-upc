import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SubCategory } from '../../catalog/entities/subcategory.entity';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  /** BIGINT en BD (12 dígitos). pg lo devuelve como string; la API lo rellena a 12 con ceros. */
  @Column({ name: 'upc_code', type: 'bigint', unique: true })
  upcCode!: string;

  @Column({
    name: 'upc_description',
    type: 'varchar',
    length: 255,
    default: '',
  })
  upcDescription!: string;

  @Column({ name: 'subcategory_code', type: 'varchar', length: 30 })
  subCategoryCode!: string;

  @ManyToOne(() => SubCategory, (sub) => sub.products, { nullable: false })
  @JoinColumn({ name: 'subcategory_code', referencedColumnName: 'code' })
  subCategory?: SubCategory;

  @Column({ name: 'date_added', type: 'timestamptz' })
  dateAdded!: Date;

  @Column({ name: 'updated_date', type: 'timestamptz' })
  updatedDate!: Date;

  @Column({ name: 'added_by', type: 'varchar', length: 100, nullable: true })
  addedBy!: string | null;

  @Column({ name: 'modified_by', type: 'varchar', length: 100, nullable: true })
  modifiedBy!: string | null;
}
