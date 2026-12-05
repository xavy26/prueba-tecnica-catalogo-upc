import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { SubCategory } from './subcategory.entity';

@Entity({ name: 'categories' })
export class Category {
  @PrimaryColumn({ type: 'varchar', length: 20 })
  code!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @OneToMany(() => SubCategory, (sub) => sub.category)
  subCategories?: SubCategory[];
}
