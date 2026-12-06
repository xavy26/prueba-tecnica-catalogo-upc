import { Type } from '@nestjs/common';
import {
  GUARDS_METADATA,
  METHOD_METADATA,
  PATH_METADATA,
} from '@nestjs/common/constants';
import { RequestMethod } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import {
  HealthCheckService,
  HealthIndicatorService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import type { OpenAPIObject } from '@nestjs/swagger';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import { ROLES_KEY } from '../auth/auth.types';
import { CatalogController } from '../catalog/catalog.controller';
import { CatalogService } from '../catalog/catalog.service';
import { HealthController } from '../health/health.controller';
import { LoadController } from '../load/load.controller';
import { LoadService } from '../load/load.service';
import { ProductsController } from '../products/products.controller';
import { ProductsService } from '../products/products.service';
import { BEARER, JWT_SECRET } from './api-docs';
import { createOpenApiDocument } from './swagger';

const CONTROLLERS: Type[] = [
  AuthController,
  CatalogController,
  HealthController,
  LoadController,
  ProductsController,
];

interface Route {
  controller: Type;
  handler: string;
  method: string;
  path: string;
  private: boolean;
  roles: string[];
}

const join = (...parts: string[]) =>
  '/' +
  parts
    .map((p) => p.replace(/^\/|\/$/g, ''))
    .filter(Boolean)
    .join('/');

/** Rutas reales leídas de los decoradores de Nest, sin pasar por Swagger. */
function discoverRoutes(): Route[] {
  const reflector = new Reflector();
  const routes: Route[] = [];
  for (const controller of CONTROLLERS) {
    const base = reflector.get<string>(PATH_METADATA, controller);
    const classGuards =
      (Reflect.getMetadata(GUARDS_METADATA, controller) as unknown[]) ?? [];
    for (const handler of Object.getOwnPropertyNames(controller.prototype)) {
      const fn = controller.prototype[handler] as () => unknown;
      const method = Reflect.getMetadata(METHOD_METADATA, fn) as
        RequestMethod | undefined;
      if (method === undefined) continue;
      const guards = [
        ...classGuards,
        ...((Reflect.getMetadata(GUARDS_METADATA, fn) as unknown[]) ?? []),
      ];
      routes.push({
        controller,
        handler,
        method: RequestMethod[method].toLowerCase(),
        path: join(base, reflector.get<string>(PATH_METADATA, fn)).replace(
          /:(\w+)/g,
          '{$1}',
        ),
        private: guards.length > 0,
        roles:
          reflector.getAllAndOverride<string[] | undefined>(ROLES_KEY, [
            fn,
            controller,
          ]) ?? [],
      });
    }
  }
  return routes;
}

type Operation = {
  summary?: string;
  description?: string;
  operationId?: string;
  tags?: string[];
  security?: Record<string, string[]>[];
  parameters?: {
    name: string;
    in: string;
    description?: string;
    schema?: { example?: unknown };
  }[];
  requestBody?: { content: Record<string, { examples?: object }> };
  responses: Record<
    string,
    {
      description?: string;
      content?: Record<string, { examples?: object; schema?: object }>;
    }
  >;
};

describe('Documentación OpenAPI', () => {
  let doc: OpenAPIObject;
  const routes = discoverRoutes();
  const operationOf = (r: Route) =>
    (doc.paths[r.path] as unknown as Record<string, Operation>)?.[r.method];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: CONTROLLERS,
      providers: [
        { provide: AuthService, useValue: {} },
        { provide: CatalogService, useValue: {} },
        { provide: LoadService, useValue: {} },
        { provide: ProductsService, useValue: {} },
        { provide: HealthCheckService, useValue: {} },
        { provide: TypeOrmHealthIndicator, useValue: {} },
        { provide: HealthIndicatorService, useValue: {} },
      ],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.init();
    doc = createOpenApiDocument(app);
    await app.close();
  });

  it('descubre las 12 rutas de la API', () => {
    expect(routes).toHaveLength(12);
  });

  it('documenta cada ruta de los controladores (matriz de cobertura)', () => {
    const missing = routes.filter((r) => !operationOf(r));
    expect(missing.map((r) => `${r.method} ${r.path}`)).toEqual([]);
    const documented = Object.values(doc.paths).flatMap((p) =>
      Object.keys(p as object),
    );
    expect(documented).toHaveLength(routes.length);
  });

  it('declara OpenAPI 3, los dos esquemas de seguridad y las etiquetas', () => {
    expect(doc.openapi).toMatch(/^3\./);
    expect(Object.keys(doc.components?.securitySchemes ?? {}).sort()).toEqual(
      [BEARER, JWT_SECRET].sort(),
    );
    expect(doc.tags?.map((t) => t.name).sort()).toEqual([
      'Authentication',
      'Catalog',
      'Health',
      'Initial load',
      'Products',
    ]);
  });

  describe.each(routes)('$method $path', (route) => {
    it('tiene summary, description, operationId y etiqueta', () => {
      const op = operationOf(route);
      expect(op.summary?.length).toBeGreaterThan(10);
      expect(op.description?.length).toBeGreaterThan(80);
      expect(op.operationId).toMatch(/^[a-z][A-Za-z]+$/);
      expect(op.tags).toHaveLength(1);
      expect(op.description).toContain('curl');
    });

    it('declara la seguridad que aplican los guards reales', () => {
      const { security } = operationOf(route);
      if (!route.private) {
        expect(security).toEqual([]);
      } else {
        expect(security).toEqual([{ [BEARER]: [], [JWT_SECRET]: [] }]);
      }
    });

    it('documenta 401 y 403 según los guards y los roles', () => {
      const codes = Object.keys(operationOf(route).responses);
      expect(codes.includes('401')).toBe(
        route.private || route.path === '/auth/login',
      );
      expect(codes.includes('403')).toBe(route.roles.includes('admin'));
    });

    it('cada respuesta tiene descripción, esquema y ejemplos', () => {
      const { responses } = operationOf(route);
      expect(Object.keys(responses).some((c) => c.startsWith('2'))).toBe(true);
      for (const [code, res] of Object.entries(responses)) {
        expect(res.description).toBeTruthy();
        const content = res.content?.['application/json'];
        expect([code, content?.schema]).not.toContain(undefined);
        expect([code, Object.keys(content?.examples ?? {}).length]).not.toEqual(
          [code, 0],
        );
      }
    });

    it('los parámetros de ruta tienen descripción y ejemplo', () => {
      const params = (operationOf(route).parameters ?? []).filter(
        (p) => p.in === 'path',
      );
      expect(params.length).toBe((route.path.match(/\{/g) ?? []).length);
      for (const p of params) {
        expect([p.name, p.description]).not.toContain(undefined);
        expect([p.name, p.schema?.example]).not.toContain(undefined);
      }
    });

    it('las operaciones con body documentan su cuerpo con ejemplos', () => {
      const hasBody = ['post', 'put', 'patch'].includes(route.method);
      const body = operationOf(route).requestBody;
      if (route.path === '/load') return;
      expect(Boolean(body)).toBe(hasBody);
      if (body) {
        expect(
          Object.keys(body.content['application/json'].examples ?? {}).length,
        ).toBeGreaterThanOrEqual(2);
      }
    });
  });

  it('todos los esquemas describen sus propiedades', () => {
    type Prop = {
      $ref?: string;
      allOf?: unknown[];
      items?: { $ref?: string };
      description?: string;
      example?: unknown;
    };
    const schemas = doc.components?.schemas as Record<
      string,
      { properties?: Record<string, Prop> }
    >;
    for (const [name, schema] of Object.entries(schemas)) {
      for (const [prop, def] of Object.entries(schema.properties ?? {})) {
        // Una propiedad que apunta a otro esquema se describe en ese esquema.
        if (def.$ref || def.allOf || def.items?.$ref) continue;
        const label = `${name}.${prop}`;
        expect([label, def.description]).not.toContain(undefined);
        expect([label, def.example]).not.toContain(undefined);
      }
    }
  });

  it('todas las referencias $ref se resuelven', () => {
    const text = JSON.stringify(doc);
    const refs = [...text.matchAll(/"\$ref":"#\/components\/schemas\/(\w+)"/g)];
    expect(refs.length).toBeGreaterThan(0);
    const schemas = Object.keys(doc.components?.schemas ?? {});
    for (const [, name] of refs) expect(schemas).toContain(name);
  });

  it('no expone propiedades sensibles en los esquemas', () => {
    const text = JSON.stringify(doc.components?.schemas).toLowerCase();
    expect(text).not.toMatch(/"password"|"hash"|"secret"/);
  });

  it('operationId es único', () => {
    const ids = Object.values(doc.paths).flatMap((p) =>
      Object.values(p as Record<string, Operation>).map((o) => o.operationId),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });
});
