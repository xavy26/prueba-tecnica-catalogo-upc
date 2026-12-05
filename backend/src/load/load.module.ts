import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../catalog/entities/category.entity';
import { SubCategory } from '../catalog/entities/subcategory.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/user.entity';
import { ImportRow } from './import-row.entity';
import { LoadController } from './load.controller';
import { LoadService } from './load.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, SubCategory, Product, User, ImportRow]),
  ],
  controllers: [LoadController],
  providers: [LoadService],
  exports: [LoadService],
})
export class LoadModule {}
