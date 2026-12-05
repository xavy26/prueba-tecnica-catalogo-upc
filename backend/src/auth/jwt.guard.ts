import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { AuthPayload } from './auth.types';

export type AuthenticatedRequest = Request & { user: AuthPayload };

/**
 * 401 sin token / token inválido / X-Jwt-Secret incorrecto.
 * Token: `Authorization: Bearer` (GET) o campo `token` del body (crear, editar, eliminar).
 */
@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const secret = this.auth.resolveSecret(req.headers['x-jwt-secret']);

    const token = this.bearerToken(req) ?? this.bodyToken(req);
    if (!token) throw new UnauthorizedException('Token requerido');

    req.user = this.auth.verify(token, secret);
    return true;
  }

  private bearerToken(req: Request): string | undefined {
    return /^Bearer\s+(\S+)$/i.exec(req.headers.authorization ?? '')?.[1];
  }

  private bodyToken(req: Request): string | undefined {
    const token = (req.body as { token?: unknown } | undefined)?.token;
    return typeof token === 'string' && token ? token : undefined;
  }
}
