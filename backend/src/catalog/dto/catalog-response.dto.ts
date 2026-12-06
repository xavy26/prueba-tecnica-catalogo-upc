import { ApiProperty } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({
    description: 'Código de la categoría. Es su identificador.',
    example: 'LAC',
    maxLength: 20,
  })
  code!: string;

  @ApiProperty({
    description:
      'Nombre de la categoría. El CSV solo trae el código, así que hoy coincide con él.',
    example: 'LAC',
    maxLength: 100,
  })
  name!: string;
}

export class SubCategoryResponseDto {
  @ApiProperty({
    description:
      'Código de la subcategoría. Empieza con el código de su categoría.',
    example: 'LAC-LEC',
    maxLength: 30,
  })
  code!: string;

  @ApiProperty({
    description: 'Nombre de la subcategoría. Hoy coincide con el código.',
    example: 'LAC-LEC',
    maxLength: 100,
  })
  name!: string;

  @ApiProperty({
    description: 'Código de la categoría a la que pertenece.',
    example: 'LAC',
    maxLength: 20,
  })
  categoryCode!: string;
}
