import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './docs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // El PDF exige aceptar peticiones desde cualquier origen.
  app.enableCors();
  setupSwagger(app); // Swagger UI en /docs; OpenAPI en /docs-json y /docs-yaml
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
