import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../users/user.entity';
import { AuthenticatedRequest } from './jwt.guard';
import { ROLES_KEY } from './auth.types';

/** Debe ejecutarse después de JwtGuard. Rol insuficiente → 403. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowed = this.reflector.getAllAndOverride<Role[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!allowed?.length) return true;

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!allowed.includes(user.role)) {
      throw new ForbiddenException(
        `El rol ${user.role} no tiene permiso para esta operación (se requiere: ${allowed.join(', ')})`,
      );
    }
    return true;
  }
}
