import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // El PDF exige aceptar peticiones desde cualquier origen.
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
