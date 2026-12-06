import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { IsIsoUtc } from '../../common/is-iso-utc.validator';

/** Un número JSON pierde el cero inicial: se rellena a 12 antes de validar. */
const upcFromNumber = ({ value }: { value: unknown }) =>
  typeof value === 'number' ? String(value).padStart(12, '0') : value;

const trimText = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/**
 * Cuerpo de crear y editar. upcCode, categoryCode y subCategoryCode son obligatorios
 * en ambos casos. Con `stopAtFirstError` los decoradores se evalúan de abajo hacia arriba:
 * `@IsNotEmpty` va el último para que un campo faltante diga solo “es obligatorio”.
 * `token` viaja en el body (lo lee JwtGuard) y se ignora aquí.
 */
export class ProductDto {
  @ApiProperty({
    description:
      'Código UPC: exactamente 12 dígitos. Es único en el catálogo. Un número JSON también se acepta y se rellena con ceros a la izquierda hasta 12 dígitos.',
    example: '123456789012',
    pattern: '^\\d{12}$',
    minLength: 12,
    maxLength: 12,
  })
  @Transform(upcFromNumber)
  @Transform(trimText)
  @Matches(/^\d{12}$/, { message: 'upcCode debe tener exactamente 12 dígitos' })
  @IsString({ message: 'upcCode debe ser texto' })
  @IsNotEmpty({ message: 'upcCode es obligatorio' })
  upcCode!: string;

  @ApiProperty({
    description:
      'Código de la categoría. Debe existir. Se recorta y se pasa a mayúsculas (`lac` equivale a `LAC`). Consulta `GET /categories`.',
    example: 'LAC',
  })
  @Transform(trimText)
  @IsString({ message: 'categoryCode debe ser texto' })
  @IsNotEmpty({ message: 'categoryCode es obligatorio' })
  categoryCode!: string;

  @ApiProperty({
    description:
      'Código de la subcategoría. Debe existir y pertenecer a `categoryCode`. Se recorta y se pasa a mayúsculas. Consulta `GET /categories/{categoryCode}/subcategories`.',
    example: 'LAC-LEC',
  })
  @Transform(trimText)
  @IsString({ message: 'subCategoryCode debe ser texto' })
  @IsNotEmpty({ message: 'subCategoryCode es obligatorio' })
  subCategoryCode!: string;

  @ApiPropertyOptional({
    description:
      'Descripción del producto. Si se omite al crear queda vacía; si se omite al editar se conserva la actual.',
    example: 'Leche entera 1L',
    maxLength: 255,
  })
  @IsOptional()
  @IsString({ message: 'upcDescription debe ser texto' })
  @MaxLength(255, { message: 'upcDescription admite máximo 255 caracteres' })
  upcDescription?: string;

  /** Auditoría: el formulario las envía tal como el usuario las ve. Si faltan, la API las completa. */
  @ApiPropertyOptional({
    description:
      'Fecha de alta en ISO 8601 UTC estricto (`YYYY-MM-DDTHH:mm:ssZ`, sin milisegundos). Si se omite al crear, es el momento actual; al editar se conserva la actual.',
    example: '2026-12-06T00:35:08Z',
    format: 'date-time',
    pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$',
  })
  @IsOptional()
  @IsIsoUtc()
  dateAdded?: string;

  @ApiPropertyOptional({
    description:
      'Fecha de modificación en ISO 8601 UTC estricto. Si se omite al crear, es el momento actual; al editar, el momento de la edición.',
    example: '2026-12-06T00:35:08Z',
    format: 'date-time',
    pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z$',
  })
  @IsOptional()
  @IsIsoUtc()
  updatedDate?: string;

  @ApiPropertyOptional({
    description:
      'Quién crea el registro. Si se omite al crear, se usa el `username` del token; al editar se conserva el actual.',
    example: 'admin@prueba.local',
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'addedBy debe ser texto' })
  @MaxLength(100)
  addedBy?: string;

  @ApiPropertyOptional({
    description:
      'Quién modifica el registro. Si se omite, se usa el `username` del token (al crear y al editar).',
    example: 'admin@prueba.local',
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'modifiedBy debe ser texto' })
  @MaxLength(100)
  modifiedBy?: string;

  @ApiPropertyOptional({
    description:
      'Alternativa a `Authorization: Bearer`: el JWT dentro del cuerpo (así lo pide el enunciado para crear y editar). No se guarda. Si llegan los dos, gana el header.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsOptional()
  @IsString()
  token?: string;
}
