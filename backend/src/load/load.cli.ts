import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { LoadService } from './load.service';

/** `pnpm run load`: aplica migraciones (al iniciar TypeORM), carga el CSV y muestra el resumen. */
async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });
  try {
    const summary = await app.get(LoadService).run();
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await app.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
