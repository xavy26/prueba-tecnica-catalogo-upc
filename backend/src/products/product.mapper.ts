import { toIsoUtc } from '../common/iso-utc';
import { Product } from './entities/product.entity';

export interface ProductResponse {
  id: number;
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string | null;
  modifiedBy: string | null;
}

/** `product.subCategory` debe venir cargada. UPC siempre de 12 dígitos (conserva el cero inicial). */
export function toProductResponse(p: Product): ProductResponse {
  return {
    id: p.id,
    upcCode: String(p.upcCode).padStart(12, '0'),
    upcDescription: p.upcDescription,
    categoryCode: p.subCategory?.categoryCode ?? '',
    subCategoryCode: p.subCategoryCode,
    dateAdded: toIsoUtc(new Date(p.dateAdded)),
    updatedDate: toIsoUtc(new Date(p.updatedDate)),
    addedBy: p.addedBy,
    modifiedBy: p.modifiedBy,
  };
}
