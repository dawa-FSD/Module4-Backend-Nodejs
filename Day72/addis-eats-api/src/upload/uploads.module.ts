import { Module } from '@nestjs/common';
import { StorageModule } from '../common/storage/storage.module.js';
import { UploadsService } from './uploads.service.js';

@Module({
  imports: [StorageModule],
  providers: [UploadsService],
  exports: [UploadsService],
})
export class UploadsModule {}
