import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InitialSchema1700000000000 } from './database/migrations/1700000000000-initial-schema';
import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { LoadModule } from './load/load.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../.env', '.env'] }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.get<string>('DATABASE_URL'),
        autoLoadEntities: true,
        synchronize: false,
        migrations: [InitialSchema1700000000000],
        migrationsRun: true,
      }),
    }),
    CommonModule,
    AuthModule,
    LoadModule,
  ],
})
export class AppModule {}
