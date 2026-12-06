/**
 * Valores de ejemplo de la documentación OpenAPI. Salen de los datos reales del proyecto
 * (productos.csv, usuarios de prueba del README), no de datos inventados.
 */
export const EXAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsInVzZXJuYW1lIjoiYWRtaW5AcHJ1ZWJhLmxvY2FsIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzk2NTE3MzA3fQ.CU4elRmMJkcpOBskkU19C28tyR5USx-l_QcDkU-niw0';

export const EXAMPLE_PRODUCT = {
  id: 1,
  upcCode: '795106933306',
  upcDescription: 'Bebida Energizante Sin Azúcar 473ml Pack 6',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-ENE',
  dateAdded: '2025-11-26T17:03:38Z',
  updatedDate: '2025-11-30T17:03:38Z',
  addedBy: 'dhernandez',
  modifiedBy: 'kmartinez',
};

export const EXAMPLE_CREATED_PRODUCT = {
  id: 110,
  upcCode: '123456789012',
  upcDescription: 'Leche entera 1L',
  categoryCode: 'LAC',
  subCategoryCode: 'LAC-LEC',
  dateAdded: '2026-12-06T00:35:08Z',
  updatedDate: '2026-12-06T00:35:08Z',
  addedBy: 'admin@prueba.local',
  modifiedBy: 'admin@prueba.local',
};

export const EXAMPLE_UPDATED_PRODUCT = {
  ...EXAMPLE_CREATED_PRODUCT,
  upcDescription: 'Leche entera 1L (editada)',
  subCategoryCode: 'LAC-YOG',
  updatedDate: '2026-12-06T00:35:15Z',
};

export const EXAMPLE_LOAD_SUMMARY = {
  totalRows: 120,
  loaded: 109,
  newlyInserted: 0,
  duplicates: 1,
  rejected: 10,
  warnings: 2,
  totals: { categories: 5, subCategories: 17, products: 109, users: 2 },
  rejections: [
    {
      line: 11,
      reason: 'UpcCode 731135748917 duplicado: ya lo usa la línea 10',
    },
    {
      line: 32,
      reason:
        'UpcCode inválido "10433218194": debe tener exactamente 12 dígitos',
    },
  ],
  warningDetails: [
    { line: 76, reason: 'UpcDescription vacía' },
    { line: 111, reason: 'UpdatedDate es anterior a DateAdded' },
  ],
};
