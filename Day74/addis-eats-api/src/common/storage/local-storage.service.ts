import { Injectable, BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { resolve, relative, dirname, isAbsolute } from "node:path";
import type { StorageService } from "./storage.interface.js";

@Injectable()
export class LocalStorageService implements StorageService {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.get<string>("UPLOAD_DIR", "uploads"));
  }

  private safePath(key: string): string {
    if (!key || isAbsolute(key)) {
      throw new BadRequestException("Invalid storage key");
    }

    const target = resolve(this.root, key);
    const rel = relative(this.root, target);

    if (rel === ".." || rel.startsWith(`..${process.platform === "win32" ? "\\" : "/"}`) || isAbsolute(rel)) {
      throw new BadRequestException("Invalid storage path");
    }

    return target;
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    if (!contentType.startsWith("image/")) {
      throw new BadRequestException("Invalid content type");
    }
    const target = this.safePath(key);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, body, { flag: "wx" });
  }

  async delete(key: string): Promise<void> {
    const target = this.safePath(key);
    await unlink(target).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }

  urlFor(key: string): string {
    return `/uploads/${key.split(/[\\/]/).map(encodeURIComponent).join("/")}`;
  }
}
