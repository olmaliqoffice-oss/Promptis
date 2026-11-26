import { Module } from '@nestjs/common';
import { StorageController } from './storage.controller';

/** StorageService itself is provided globally by CoreModule. */
@Module({ controllers: [StorageController] })
export class StorageModule {}
