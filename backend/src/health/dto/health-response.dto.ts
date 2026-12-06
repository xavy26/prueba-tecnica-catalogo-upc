import { ApiProperty } from '@nestjs/swagger';

const INDICATORS = {
  type: 'object' as const,
  description:
    'Resultado por indicador. La clave es el nombre del indicador (`api`, `database`).',
  additionalProperties: {
    type: 'object' as const,
    properties: {
      status: { type: 'string' as const, enum: ['up', 'down'] },
    },
    additionalProperties: true,
  },
};

/** Formato de `@nestjs/terminus`. */
export class HealthResponseDto {
  @ApiProperty({
    description:
      '`ok` si todos los indicadores están arriba; `error` si alguno cae.',
    enum: ['ok', 'error', 'shutting_down'],
    example: 'ok',
  })
  status!: string;

  @ApiProperty({
    ...INDICATORS,
    description: 'Indicadores que están `up`.',
    example: {
      api: { status: 'up', uptimeSeconds: 21 },
      database: { status: 'up' },
    },
  })
  info!: Record<string, unknown>;

  @ApiProperty({
    ...INDICATORS,
    description: 'Indicadores que están `down`. Vacío si todo está bien.',
    example: {},
  })
  error!: Record<string, unknown>;

  @ApiProperty({
    ...INDICATORS,
    description: 'Todos los indicadores, con su estado.',
    example: {
      api: { status: 'up', uptimeSeconds: 21 },
      database: { status: 'up' },
    },
  })
  details!: Record<string, unknown>;
}
