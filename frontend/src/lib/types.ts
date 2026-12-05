export type Role = 'admin' | 'manager';

export interface SessionUser {
  id: number;
  username: string;
  role: Role;
}

export interface Product {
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

export interface Category {
  code: string;
  name: string;
}

export interface SubCategory {
  code: string;
  name: string;
  categoryCode: string;
}

/** Lo que envía el formulario (el token lo agrega el cliente de la API). */
export interface ProductInput {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  addedBy: string;
  updatedDate: string;
  modifiedBy: string;
}
