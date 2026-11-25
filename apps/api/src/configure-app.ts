import type { INestApplication } from '@nestjs/common';
import type { Config } from './config';

export function configureApp(app: INestApplication, config: Config): void {
  app.enableCors({ origin: config.webOrigin });
}
