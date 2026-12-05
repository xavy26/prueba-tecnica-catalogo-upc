import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import * as jwt from 'jsonwebtoken';
import request from 'supertest';
import { AuthService } from '../auth/auth.service';
import { JwtGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AllExceptionsFilter } from '../common/all-exceptions.filter';
import { UsersService } from '../users/users.service';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

const SECRET = 'secreto-de-prueba';
const token = (role: string) =>
  jwt.sign({ sub: 1, username: `${role}@prueba.local`, role }, SECRET, {
    algorithm: 'HS256',
  });
const body = {
  upcCode: '778100434956',
  categoryCode: 'LAC',
  subCategoryCode: 'LAC-LEC',
};

/** Prueba HTTP real de guards, roles, validación y filtro; el servicio de productos va simulado. */
describe('ProductsController (HTTP: autenticación y roles)', () => {
  let app: INestApplication;
  const service = {
    findAll: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue({ id: 1 }),
    create: jest.fn().mockResolvedValue({ id: 2 }),
    update: jest.fn().mockResolvedValue({ id: 1 }),
    remove: jest.fn().mockResolvedValue({ id: 1, deleted: true }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        AuthService,
        JwtGuard,
        RolesGuard,
        { provide: ProductsService, useValue: service },
        { provide: UsersService, useValue: {} },
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => SECRET, get: () => 'true' },
        },
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        stopAtFirstError: true,
      }),
    );
    await app.init();
  });

  afterAll(() => app.close());
  beforeEach(() => jest.clearAllMocks());

  const http = () => request(app.getHttpServer());
  const withSecret = (r: request.Test) => r.set('X-Jwt-Secret', SECRET);

  describe('401', () => {
    it('GET sin token', async () => {
      await withSecret(http().get('/products')).expect(401);
    });
    it('GET con token inválido', async () => {
      await withSecret(http().get('/products'))
        .set('Authorization', 'Bearer basura')
        .expect(401);
    });
    it('GET sin X-Jwt-Secret', async () => {
      await http()
        .get('/products')
        .set('Authorization', `Bearer ${token('admin')}`)
        .expect(401);
    });
    it('POST sin token en el body', async () => {
      await withSecret(http().post('/products')).send(body).expect(401);
    });
  });

  describe('manager (solo consulta) — HU-04', () => {
    const bearer = () => `Bearer ${token('manager')}`;

    it('puede listar y ver el detalle', async () => {
      await withSecret(http().get('/products'))
        .set('Authorization', bearer())
        .expect(200);
      await withSecret(http().get('/products/1'))
        .set('Authorization', bearer())
        .expect(200);
    });

    it.each([
      [
        'POST',
        () =>
          withSecret(http().post('/products')).send({
            ...body,
            token: token('manager'),
          }),
      ],
      [
        'PUT',
        () =>
          withSecret(http().put('/products/1')).send({
            ...body,
            token: token('manager'),
          }),
      ],
      [
        'PATCH',
        () =>
          withSecret(http().patch('/products/1')).send({
            ...body,
            token: token('manager'),
          }),
      ],
      [
        'DELETE',
        () =>
          withSecret(http().delete('/products/1')).set(
            'Authorization',
            bearer(),
          ),
      ],
      [
        'GET /:id/delete',
        () =>
          withSecret(http().get('/products/1/delete')).set(
            'Authorization',
            bearer(),
          ),
      ],
    ])('recibe 403 al intentar %s', async (_name, call) => {
      await call().expect(403);
      expect(service.create).not.toHaveBeenCalled();
      expect(service.update).not.toHaveBeenCalled();
      expect(service.remove).not.toHaveBeenCalled();
    });
  });

  describe('admin', () => {
    it('crea con el token en el body', async () => {
      await withSecret(http().post('/products'))
        .send({ ...body, token: token('admin') })
        .expect(201);
      expect(service.create).toHaveBeenCalledTimes(1);
    });

    it('400 indicando el campo obligatorio faltante', async () => {
      const res = await withSecret(http().post('/products'))
        .send({ upcCode: '778100434956', token: token('admin') })
        .expect(400);
      expect(res.body.message).toEqual([
        'categoryCode es obligatorio',
        'subCategoryCode es obligatorio',
      ]);
      expect(service.create).not.toHaveBeenCalled();
    });

    it('edita con PUT y PATCH', async () => {
      await withSecret(http().put('/products/1'))
        .send({ ...body, token: token('admin') })
        .expect(200);
      await withSecret(http().patch('/products/1'))
        .send({ ...body, token: token('admin') })
        .expect(200);
      expect(service.update).toHaveBeenCalledTimes(2);
    });

    it('elimina por GET /:id/delete y por DELETE', async () => {
      const auth = `Bearer ${token('admin')}`;
      await withSecret(http().get('/products/1/delete'))
        .set('Authorization', auth)
        .expect(200);
      await withSecret(http().delete('/products/1'))
        .set('Authorization', auth)
        .expect(200);
      expect(service.remove).toHaveBeenCalledTimes(2);
    });

    it('400 si el id no es numérico', async () => {
      await withSecret(http().get('/products/abc'))
        .set('Authorization', `Bearer ${token('admin')}`)
        .expect(400);
    });
  });
});
