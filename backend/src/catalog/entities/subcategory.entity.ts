import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { Product } from '../../products/entities/product.entity';

@Entity({ name: 'subcategories' })
export class SubCategory {
  @PrimaryColumn({ type: 'varchar', length: 30 })
  code!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ name: 'category_code', type: 'varchar', length: 20 })
  categoryCode!: string;

  @ManyToOne(() => Category, (category) => category.subCategories, {
    nullable: false,
  })
  @JoinColumn({ name: 'category_code', referencedColumnName: 'code' })
  category?: Category;

  @OneToMany(() => Product, (product) => product.subCategory)
  products?: Product[];
}
