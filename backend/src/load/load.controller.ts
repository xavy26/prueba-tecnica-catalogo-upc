import { Controller, HttpCode, Post } from '@nestjs/common';
import { LoadService, LoadSummary } from './load.service';

@Controller('load')
export class LoadController {
  constructor(private readonly loadService: LoadService) {}

  /** Carga inicial desde el CSV. Sin token, para facilitar la instalación (HU-01). */
  @Post()
  @HttpCode(200)
  run(): Promise<LoadSummary> {
    return this.loadService.run();
  }
}
