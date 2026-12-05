import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ProductDto } from './dto/product.dto';

const base = {
  upcCode: '778100434956',
  categoryCode: 'LAC',
  subCategoryCode: 'LAC-LEC',
};

async function messages(body: object): Promise<string[]> {
  const errors = await validate(plainToInstance(ProductDto, body));
  return errors.flatMap((e) => Object.values(e.constraints ?? {}));
}

describe('ProductDto (campos obligatorios, HU-02 CA4)', () => {
  it('acepta el mínimo: upcCode, categoryCode y subCategoryCode', async () => {
    expect(await messages(base)).toEqual([]);
  });

  it.each(['upcCode', 'categoryCode', 'subCategoryCode'])(
    'indica que %s es obligatorio',
    async (field) => {
      const body: Record<string, unknown> = { ...base };
      delete body[field];
      expect(await messages(body)).toContain(`${field} es obligatorio`);
    },
  );

  it('trata un valor en blanco como faltante', async () => {
    expect(await messages({ ...base, categoryCode: '   ' })).toContain(
      'categoryCode es obligatorio',
    );
  });

  it.each(['123', '77810043495A', '7781004349561'])(
    'rechaza upcCode %s',
    async (upc) => {
      expect(await messages({ ...base, upcCode: upc })).toContain(
        'upcCode debe tener exactamente 12 dígitos',
      );
    },
  );

  it('acepta un upcCode numérico y recupera el cero inicial', async () => {
    const dto = plainToInstance(ProductDto, { ...base, upcCode: 10433218194 });
    expect(dto.upcCode).toBe('010433218194');
    expect(await validate(dto)).toHaveLength(0);
  });

  it('exige fechas ISO UTC válidas', async () => {
    expect(
      await messages({ ...base, dateAdded: '2026-01-15T14:30:00Z' }),
    ).toEqual([]);
    expect(await messages({ ...base, dateAdded: '15/03/2026' })).toHaveLength(
      1,
    );
    expect(
      await messages({ ...base, updatedDate: '2026-02-30T10:00:00Z' }),
    ).toHaveLength(1);
  });
});
