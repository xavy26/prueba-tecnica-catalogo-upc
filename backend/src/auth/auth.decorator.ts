import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { Role } from '../users/user.entity';
import { JwtGuard } from './jwt.guard';
import { ROLES_KEY } from './auth.types';
import { RolesGuard } from './roles.guard';

/** `@Auth()` exige token válido; `@Auth('admin')` además restringe por rol. */
export const Auth = (...roles: Role[]) =>
  applyDecorators(
    SetMetadata(ROLES_KEY, roles),
    UseGuards(JwtGuard, RolesGuard),
  );
