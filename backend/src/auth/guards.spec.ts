import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { ROLES_KEY } from './auth.types';
import { JwtGuard } from './jwt.guard';
import { RolesGuard } from './roles.guard';

const SECRET = 'secreto-de-prueba';
const auth = new AuthService(
  {} as UsersService,
  { getOrThrow: () => SECRET } as unknown as ConfigService,
);
const tokenFor = (role: string) =>
  jwt.sign({ sub: 1, username: 'u', role }, SECRET, { algorithm: 'HS256' });

function ctx(
  req: object,
  handler: () => void = () => undefined,
): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => req }),
    getHandler: () => handler,
    getClass: () => class {},
  } as unknown as ExecutionContext;
}

describe('JwtGuard', () => {
  const guard = new JwtGuard(auth);

  it('acepta Bearer en el header (GET)', () => {
    const req: Record<string, unknown> = {
      headers: {
        'x-jwt-secret': SECRET,
        authorization: `Bearer ${tokenFor('manager')}`,
      },
    };
    expect(guard.canActivate(ctx(req))).toBe(true);
    expect(req.user).toMatchObject({ role: 'manager' });
  });

  it('acepta el token en el body (crear/editar/eliminar)', () => {
    const req = {
      headers: { 'x-jwt-secret': SECRET },
      body: { token: tokenFor('admin') },
    };
    expect(guard.canActivate(ctx(req))).toBe(true);
  });

  it('401 sin token', () => {
    expect(() =>
      guard.canActivate(ctx({ headers: { 'x-jwt-secret': SECRET } })),
    ).toThrow(UnauthorizedException);
  });

  it('401 con token inválido', () => {
    const req = {
      headers: { 'x-jwt-secret': SECRET, authorization: 'Bearer basura' },
    };
    expect(() => guard.canActivate(ctx(req))).toThrow(UnauthorizedException);
  });

  it('401 con X-Jwt-Secret incorrecto aunque el token sea válido para ese secreto', () => {
    const forged = jwt.sign({ sub: 1, username: 'u', role: 'admin' }, 'mio', {
      algorithm: 'HS256',
    });
    const req = {
      headers: { 'x-jwt-secret': 'mio', authorization: `Bearer ${forged}` },
    };
    expect(() => guard.canActivate(ctx(req))).toThrow(UnauthorizedException);
  });
});

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);
  const handler = () => undefined;
  Reflect.defineMetadata(ROLES_KEY, ['admin'], handler);

  it('admin puede ejecutar una operación de admin', () => {
    expect(guard.canActivate(ctx({ user: { role: 'admin' } }, handler))).toBe(
      true,
    );
  });

  it('manager recibe 403 en una operación de admin', () => {
    expect(() =>
      guard.canActivate(ctx({ user: { role: 'manager' } }, handler)),
    ).toThrow(ForbiddenException);
  });

  it('sin roles requeridos deja pasar a cualquier autenticado', () => {
    expect(guard.canActivate(ctx({ user: { role: 'manager' } }))).toBe(true);
  });
});
