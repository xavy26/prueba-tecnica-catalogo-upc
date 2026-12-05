import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import * as jwt from 'jsonwebtoken';
import { UsersService } from '../users/users.service';
import { AuthPayload, ROLES } from './auth.types';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  /**
   * El Front envía el JWT_SECRET en `X-Jwt-Secret` y la API firma/valida con ese secreto.
   * Decisión: solo se acepta si coincide con el JWT_SECRET configurado en el servidor;
   * así nadie puede forjar tokens (p. ej. de admin) eligiendo su propio secreto.
   */
  resolveSecret(header: string | string[] | undefined): string {
    const expected = this.config.getOrThrow<string>('JWT_SECRET');
    const received = Array.isArray(header) ? header[0] : header;
    if (!received)
      throw new UnauthorizedException('Falta el header X-Jwt-Secret');
    const a = Buffer.from(received);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException('X-Jwt-Secret inválido');
    }
    return expected;
  }

  async login(
    username: string,
    password: string,
    secretHeader: string | string[] | undefined,
  ): Promise<{ accessToken: string }> {
    const secret = this.resolveSecret(secretHeader);
    const user = await this.users.findByUsername(username);
    if (!user) throw new UnauthorizedException('El usuario no existe');
    if (user.password !== password)
      throw new UnauthorizedException('La contraseña es incorrecta');

    const payload: AuthPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    // Sin expiresIn: el token no expira. Algoritmo fijo HS256.
    return { accessToken: jwt.sign(payload, secret, { algorithm: 'HS256' }) };
  }

  /** Verifica firma HS256 (rechaza `none` y otros algoritmos) y forma del payload. */
  verify(token: string, secret: string): AuthPayload {
    try {
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
      if (typeof decoded === 'string') throw new Error('payload inválido');
      const { sub, username, role } = decoded as Partial<AuthPayload>;
      if (
        typeof sub !== 'number' ||
        typeof username !== 'string' ||
        typeof role !== 'string' ||
        !(ROLES as readonly string[]).includes(role)
      ) {
        throw new Error('payload inválido');
      }
      return { sub, username, role };
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
  }
}
