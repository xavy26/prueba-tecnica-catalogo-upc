import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

const SECRET = 'secreto-de-prueba';
const admin: User = {
  id: 1,
  username: 'admin@prueba.local',
  password: 'Admin123!',
  role: 'admin',
};

function build(user: User | null = admin) {
  const users = {
    findByUsername: jest.fn().mockResolvedValue(user),
  } as unknown as UsersService;
  const config = { getOrThrow: () => SECRET } as unknown as ConfigService;
  return new AuthService(users, config);
}

describe('AuthService.login', () => {
  it('devuelve un JWT HS256 con el rol y sin expiración', async () => {
    const { accessToken } = await build().login(
      admin.username,
      admin.password,
      SECRET,
    );
    const { header, payload } = jwt.decode(accessToken, { complete: true }) as {
      header: { alg: string };
      payload: Record<string, unknown>;
    };
    expect(header.alg).toBe('HS256');
    expect(payload).toMatchObject({
      sub: 1,
      username: admin.username,
      role: 'admin',
    });
    expect(payload).not.toHaveProperty('exp');
    expect(
      jwt.verify(accessToken, SECRET, { algorithms: ['HS256'] }),
    ).toBeTruthy();
  });

  it('401 indicando que el usuario no existe', async () => {
    await expect(build(null).login('nadie', 'x', SECRET)).rejects.toThrow(
      'El usuario no existe',
    );
  });

  it('401 indicando que la contraseña es incorrecta', async () => {
    await expect(build().login(admin.username, 'mala', SECRET)).rejects.toThrow(
      'La contraseña es incorrecta',
    );
  });

  it.each([undefined, '', 'otro-secreto'])(
    '401 si X-Jwt-Secret es %p',
    async (header) => {
      await expect(
        build().login(admin.username, admin.password, header),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    },
  );
});

describe('AuthService.verify', () => {
  const svc = build();
  const sign = (
    payload: object,
    secret = SECRET,
    algorithm: jwt.Algorithm = 'HS256',
  ) => jwt.sign(payload, secret, { algorithm });

  it('acepta un token válido', () => {
    const p = svc.verify(
      sign({ sub: 1, username: 'a', role: 'manager' }),
      SECRET,
    );
    expect(p.role).toBe('manager');
  });

  it('rechaza firma incorrecta', () => {
    expect(() =>
      svc.verify(
        sign({ sub: 1, username: 'a', role: 'admin' }, 'otro'),
        SECRET,
      ),
    ).toThrow(UnauthorizedException);
  });

  it('rechaza algoritmos distintos de HS256', () => {
    const hs512 = sign(
      { sub: 1, username: 'a', role: 'admin' },
      SECRET,
      'HS512',
    );
    expect(() => svc.verify(hs512, SECRET)).toThrow(UnauthorizedException);
  });

  it('rechaza alg=none', () => {
    const b64 = (o: object) =>
      Buffer.from(JSON.stringify(o)).toString('base64url');
    const none = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: 1, username: 'a', role: 'admin' })}.`;
    expect(() => svc.verify(none, SECRET)).toThrow(UnauthorizedException);
  });

  it('rechaza un rol desconocido', () => {
    expect(() =>
      svc.verify(sign({ sub: 1, username: 'a', role: 'root' }), SECRET),
    ).toThrow(UnauthorizedException);
  });
});
