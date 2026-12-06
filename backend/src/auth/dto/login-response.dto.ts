import { ApiProperty } from '@nestjs/swagger';
import { EXAMPLE_JWT } from '../../docs/examples';

export class LoginResponseDto {
  @ApiProperty({
    description:
      'JWT firmado con HS256. No expira (no lleva `exp`). Claims: `sub` (id del usuario), `username`, `role` (`admin` o `manager`) e `iat`.',
    example: EXAMPLE_JWT,
  })
  accessToken!: string;
}
