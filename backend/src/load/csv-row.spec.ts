import { parseCsv, parseIsoUtc, sameProduct, validateRow } from './csv-row';

const ok = [
  '1',
  'Leche Entera 1L',
  '778100434956',
  'LAC',
  'LAC-LEC',
  '2026-01-19T13:52:50Z',
  '2026-01-31T14:36:50Z',
  'mrivera',
  'kmartinez',
];
const withCell = (i: number, v: string) => ok.map((c, k) => (k === i ? v : c));

describe('parseIsoUtc', () => {
  it('acepta ISO UTC válida', () =>
    expect(parseIsoUtc('2026-01-15T14:30:00Z')).toBeInstanceOf(Date));
  it.each([
    '2026-02-30T10:00:00Z',
    '15/03/2026 10:00',
    '2026-01-15T14:30:00',
    '2026-01-15T14:30:00.000Z',
  ])('rechaza %s', (v) => expect(parseIsoUtc(v)).toBeNull());
});

describe('validateRow', () => {
  it('acepta una fila válida', () => {
    const r = validateRow(ok);
    expect(r.ok && r.warnings).toEqual([]);
  });

  it('rechaza columnas de más (coma sin comillas)', () => {
    const r = validateRow([...ok, 'extra']);
    expect(r).toMatchObject({
      ok: false,
      reason: expect.stringContaining('10 columnas'),
    });
  });

  it.each([['4.24E+11'], ['32871O122691'], ['10433218194'], ['']])(
    'rechaza UpcCode inválido %s',
    (upc) => {
      expect(validateRow(withCell(2, upc))).toMatchObject({ ok: false });
    },
  );

  it('hace trim del UPC y normaliza códigos a mayúsculas', () => {
    const r = validateRow(
      withCell(2, ' 863794026546 ').map((c, i) =>
        i === 3 ? 'lac' : i === 4 ? 'lac-lec' : c,
      ),
    );
    expect(r.ok && r.row.upcCode).toBe('863794026546');
    expect(r.ok && r.row.subCategoryCode).toBe('LAC-LEC');
  });

  it('conserva el cero inicial del UPC como texto', () => {
    const r = validateRow(withCell(2, '010433218194'));
    expect(r.ok && r.row.upcCode).toBe('010433218194');
  });

  it('exige CategoryCode y SubCategoryCode', () => {
    expect(validateRow(withCell(3, ''))).toMatchObject({
      ok: false,
      reason: 'CategoryCode obligatorio',
    });
    expect(validateRow(withCell(4, ''))).toMatchObject({
      ok: false,
      reason: 'SubCategoryCode obligatorio',
    });
  });

  it('rechaza una SubCategoría que no pertenece a la Categoría', () => {
    expect(validateRow(withCell(3, 'BEB'))).toMatchObject({
      ok: false,
      reason: expect.stringContaining('no pertenece'),
    });
  });

  it('rechaza fechas inválidas', () => {
    expect(validateRow(withCell(5, '2026-02-30T10:00:00Z'))).toMatchObject({
      ok: false,
    });
    expect(validateRow(withCell(6, '15/03/2026 10:00'))).toMatchObject({
      ok: false,
    });
  });

  it('carga con aviso: descripción vacía y UpdatedDate < DateAdded', () => {
    const r = validateRow(
      withCell(1, '').map((c, i) => (i === 6 ? '2026-01-01T00:00:00Z' : c)),
    );
    expect(r.ok && r.warnings).toHaveLength(2);
  });
});

describe('sameProduct', () => {
  it('detecta fila repetida idéntica y distingue una distinta', () => {
    const a = validateRow(ok);
    const b = validateRow(ok);
    const c = validateRow(withCell(1, 'Otro nombre'));
    if (!a.ok || !b.ok || !c.ok) throw new Error('filas de prueba inválidas');
    expect(sameProduct(a.row, b.row)).toBe(true);
    expect(sameProduct(a.row, c.row)).toBe(false);
  });
});

describe('parseCsv', () => {
  const BOM = String.fromCharCode(0xfeff);
  const header =
    'Id,UpcDescription,UpcCode,CategoryCode,SubCategoryCode,DateAdded,UpdatedDate,AddedBy,ModifiedBy';

  it('maneja BOM, comas y comillas escapadas', () => {
    const csv = `${BOM}${header}\n1,"Galletas, Pasas",778100434956,SNK,SNK-GAL,2026-01-01T00:00:00Z,2026-01-02T00:00:00Z,a,b\n2,"Agua ""Premium""",778100434957,BEB,BEB-AGU,2026-01-01T00:00:00Z,2026-01-02T00:00:00Z,a,b\n`;
    const lines = parseCsv(csv);
    expect(lines).toHaveLength(2);
    expect(lines[0].cells[1]).toBe('Galletas, Pasas');
    expect(lines[1].cells[1]).toBe('Agua "Premium"');
    expect(lines[1].line).toBe(3);
  });

  it('falla si el encabezado no coincide', () => {
    expect(() => parseCsv('a,b,c\n1,2,3\n')).toThrow('Encabezado');
  });
});
