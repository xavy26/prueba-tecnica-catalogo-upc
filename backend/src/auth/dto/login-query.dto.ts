import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginQueryDto {
  @ApiProperty({
    description:
      'Correo del usuario. Se compara tal cual, sin distinguir nada más.',
    example: 'admin@prueba.local',
  })
  @IsString({ message: 'username debe ser texto' })
  @IsNotEmpty({ message: 'username es obligatorio' })
  username!: string;

  @ApiProperty({
    description:
      'Contraseña en claro (viaja en la URL: ver los riesgos documentados en el README).',
    example: 'Admin123!',
  })
  @IsString({ message: 'password debe ser texto' })
  @IsNotEmpty({ message: 'password es obligatorio' })
  password!: string;
}
