import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { STORAGE } from "./storage.constants.js";
import { LocalStorageService } from "./local-storage.service.js";

@Module({
  imports: [ConfigModule],
  providers: [
    LocalStorageService,
    { provide: STORAGE, useExisting: LocalStorageService }
  ],
  exports: [STORAGE]
})
export class StorageModule {}
