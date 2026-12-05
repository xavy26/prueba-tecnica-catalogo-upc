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
  @Transform(upcFromNumber)
  @Transform(trimText)
  @Matches(/^\d{12}$/, { message: 'upcCode debe tener exactamente 12 dígitos' })
  @IsString({ message: 'upcCode debe ser texto' })
  @IsNotEmpty({ message: 'upcCode es obligatorio' })
  upcCode!: string;

  @Transform(trimText)
  @IsString({ message: 'categoryCode debe ser texto' })
  @IsNotEmpty({ message: 'categoryCode es obligatorio' })
  categoryCode!: string;

  @Transform(trimText)
  @IsString({ message: 'subCategoryCode debe ser texto' })
  @IsNotEmpty({ message: 'subCategoryCode es obligatorio' })
  subCategoryCode!: string;

  @IsOptional()
  @IsString({ message: 'upcDescription debe ser texto' })
  @MaxLength(255, { message: 'upcDescription admite máximo 255 caracteres' })
  upcDescription?: string;

  /** Auditoría: el formulario las envía tal como el usuario las ve. Si faltan, la API las completa. */
  @IsOptional()
  @IsIsoUtc()
  dateAdded?: string;

  @IsOptional()
  @IsIsoUtc()
  updatedDate?: string;

  @IsOptional()
  @IsString({ message: 'addedBy debe ser texto' })
  @MaxLength(100)
  addedBy?: string;

  @IsOptional()
  @IsString({ message: 'modifiedBy debe ser texto' })
  @MaxLength(100)
  modifiedBy?: string;

  @IsOptional()
  @IsString()
  token?: string;
}
