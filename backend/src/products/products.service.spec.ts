import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { AuthPayload } from '../auth/auth.types';
import { Category } from '../catalog/entities/category.entity';
import { SubCategory } from '../catalog/entities/subcategory.entity';
import { ProductDto } from './dto/product.dto';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';

const user: AuthPayload = {
  sub: 1,
  username: 'admin@prueba.local',
  role: 'admin',
};
const dto: ProductDto = {
  upcCode: '010433218194',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-AGU',
};

function stored(over: Partial<Product> = {}): Product {
  return {
    id: 7,
    upcCode: '10433218194', // bigint llega sin cero inicial
    upcDescription: 'Agua',
    subCategoryCode: 'BEB-AGU',
    subCategory: { code: 'BEB-AGU', name: 'BEB-AGU', categoryCode: 'BEB' },
    dateAdded: new Date('2026-01-15T14:30:00.000Z'),
    updatedDate: new Date('2026-01-16T10:00:00.000Z'),
    addedBy: 'mrivera',
    modifiedBy: 'kmartinez',
    ...over,
  };
}

function build() {
  const products = {
    find: jest.fn().mockResolvedValue([stored()]),
    findOne: jest.fn(),
    create: jest.fn((x: Partial<Product>) => x as Product),
    save: jest
      .fn()
      .mockImplementation((p: Product) =>
        Promise.resolve({ ...p, id: p.id ?? 7 }),
      ),
    delete: jest.fn(),
  };
  const categories = { existsBy: jest.fn().mockResolvedValue(true) };
  const subCategories = {
    findOneBy: jest
      .fn()
      .mockResolvedValue({ code: 'BEB-AGU', categoryCode: 'BEB' }),
  };
  const service = new ProductsService(
    products as unknown as Repository<Product>,
    categories as unknown as Repository<Category>,
    subCategories as unknown as Repository<SubCategory>,
  );
  return { service, products, categories, subCategories };
}

describe('ProductsService', () => {
  describe('lectura', () => {
    it('devuelve el UPC con 12 dígitos, categoría derivada y fechas ISO UTC sin milisegundos', async () => {
      const { service } = build();
      const [p] = await service.findAll();
      expect(p).toMatchObject({
        upcCode: '010433218194',
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-AGU',
        dateAdded: '2026-01-15T14:30:00Z',
        updatedDate: '2026-01-16T10:00:00Z',
      });
    });

    it('404 con mensaje claro si el id no existe', async () => {
      const { service, products } = build();
      products.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(
        new NotFoundException('El producto con id 999 no existe'),
      );
    });
  });

  describe('create', () => {
    it('400 si la categoría no existe', async () => {
      const { service, categories } = build();
      categories.existsBy.mockResolvedValue(false);
      await expect(service.create(dto, user)).rejects.toThrow(
        'La categoría BEB no existe',
      );
    });

    it('400 si la subcategoría no existe', async () => {
      const { service, subCategories } = build();
      subCategories.findOneBy.mockResolvedValue(null);
      await expect(service.create(dto, user)).rejects.toThrow(
        'La subcategoría BEB-AGU no existe',
      );
    });

    it('400 si la subcategoría no pertenece a la categoría', async () => {
      const { service, subCategories } = build();
      subCategories.findOneBy.mockResolvedValue({
        code: 'LAC-LEC',
        categoryCode: 'LAC',
      });
      await expect(
        service.create({ ...dto, subCategoryCode: 'LAC-LEC' }, user),
      ).rejects.toThrow(
        new BadRequestException(
          'La subcategoría LAC-LEC no pertenece a la categoría BEB',
        ),
      );
    });

    it('409 si el UpcCode ya existe', async () => {
      const { service, products } = build();
      products.findOne.mockResolvedValueOnce({ id: 3 });
      await expect(service.create(dto, user)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('completa auditoría con el usuario del token cuando el formulario no la envía', async () => {
      const { service, products } = build();
      products.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(stored());
      await service.create(dto, user);
      expect(products.create).toHaveBeenCalledWith(
        expect.objectContaining({
          addedBy: user.username,
          modifiedBy: user.username,
        }),
      );
    });

    it('guarda tal cual la auditoría que envía el formulario', async () => {
      const { service, products } = build();
      products.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(stored());
      await service.create(
        {
          ...dto,
          dateAdded: '2026-01-01T00:00:00Z',
          addedBy: 'mrivera',
          modifiedBy: 'jlopez',
          updatedDate: '2026-01-02T00:00:00Z',
        },
        user,
      );
      expect(products.create).toHaveBeenCalledWith(
        expect.objectContaining({
          dateAdded: new Date('2026-01-01T00:00:00Z'),
          updatedDate: new Date('2026-01-02T00:00:00Z'),
          addedBy: 'mrivera',
          modifiedBy: 'jlopez',
        }),
      );
    });
  });

  describe('update', () => {
    it('404 si el producto no existe', async () => {
      const { service, products } = build();
      products.findOne.mockResolvedValue(null);
      await expect(service.update(5, dto, user)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('permite conservar su propio UpcCode', async () => {
      const { service, products } = build();
      products.findOne
        .mockResolvedValueOnce(stored()) // getOrFail
        .mockResolvedValueOnce({ id: 7 }) // assertUpcFree encuentra el mismo producto
        .mockResolvedValueOnce(stored()); // findOne final
      await expect(service.update(7, dto, user)).resolves.toBeDefined();
    });

    it('409 si el UpcCode pertenece a otro producto', async () => {
      const { service, products } = build();
      products.findOne
        .mockResolvedValueOnce(stored())
        .mockResolvedValueOnce({ id: 99 });
      await expect(service.update(7, dto, user)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('actualiza updatedDate y modifiedBy cuando el formulario no los envía', async () => {
      const { service, products } = build();
      products.findOne
        .mockResolvedValueOnce(stored())
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(stored());
      await service.update(7, dto, user);
      const saved = products.save.mock.calls[0][0] as Product;
      expect(saved.modifiedBy).toBe(user.username);
      expect(saved.updatedDate.getTime()).toBeGreaterThan(
        new Date('2026-01-16T10:00:00Z').getTime(),
      );
      expect(saved.addedBy).toBe('mrivera'); // no se pisa
    });
  });

  describe('remove', () => {
    it('404 si no existe', async () => {
      const { service, products } = build();
      products.delete.mockResolvedValue({ affected: 0 });
      await expect(service.remove(1)).rejects.toBeInstanceOf(NotFoundException);
    });

    it('elimina y confirma', async () => {
      const { service, products } = build();
      products.delete.mockResolvedValue({ affected: 1 });
      await expect(service.remove(1)).resolves.toEqual({
        id: 1,
        deleted: true,
      });
    });
  });
});
