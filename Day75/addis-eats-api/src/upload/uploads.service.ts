import {
  Injectable,
  Inject,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';

import { STORAGE } from '../common/storage/storage.constants.js';
import type { StorageService } from '../common/storage/storage.interface.js';

import { ALLOWED_IMAGE_MIMES, MAX_FILE_SIZE } from './image.constants.js';

export interface StoredImage {
  imageKey: string;
  thumbnailKey: string;
  originalName: string;
  mimeType: 'image/webp';
  size: number;
  thumbnailSize: number;
}

@Injectable()
export class UploadsService {
  constructor(
    @Inject(STORAGE)
    private readonly storage: StorageService,
  ) {}

  async store(file: Express.Multer.File): Promise<StoredImage> {
    // 1. Check whether a file exists
    if (!file?.buffer?.length) {
      throw new UnprocessableEntityException('Image file is required');
    }

    // 2. Check maximum file size (2 MB)
    if (file.size > MAX_FILE_SIZE || file.buffer.length > MAX_FILE_SIZE) {
      throw new UnprocessableEntityException('Image must not exceed 2 MB');
    }

    // 3. Detect actual file type using file content (magic numbers)
    const detected = await fileTypeFromBuffer(file.buffer);

    if (
      !detected ||
      !ALLOWED_IMAGE_MIMES.includes(
        detected.mime as (typeof ALLOWED_IMAGE_MIMES)[number],
      )
    ) {
      throw new UnprocessableEntityException(
        'Only JPEG, PNG and WebP images are accepted',
      );
    }

    // 4. Convert original image and create thumbnail
    let full: Buffer;
    let thumb: Buffer;

    try {
      const pipeline = sharp(file.buffer, {
        limitInputPixels: 40_000_000,
      }).rotate();

      [full, thumb] = await Promise.all([
        pipeline
          .clone()
          .resize(1200, 800, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 82 })
          .toBuffer(),

        pipeline
          .clone()
          .resize(320, 240, {
            fit: 'cover',
            position: 'centre',
          })
          .webp({ quality: 70 })
          .toBuffer(),
      ]);
    } catch {
      throw new UnprocessableEntityException('Image could not be processed');
    }

    // 5. Generate secure UUID filenames
    const id = randomUUID();

    const imageKey = `images/${id}.webp`;
    const thumbnailKey = `images/${id}-thumb.webp`;

    // 6. Save original converted image
    await this.storage.put(imageKey, full, 'image/webp');

    // 7. Save thumbnail; rollback original if this fails
    try {
      await this.storage.put(thumbnailKey, thumb, 'image/webp');
    } catch (error) {
      await this.storage.delete(imageKey);
      throw error;
    }

    // 8. Return stored image information
    return {
      imageKey,
      thumbnailKey,
      originalName: file.originalname.slice(0, 255),
      mimeType: 'image/webp',
      size: full.length,
      thumbnailSize: thumb.length,
    };
  }

  // 9. Delete original image and thumbnail
  async remove(
    image: Pick<StoredImage, 'imageKey' | 'thumbnailKey'>,
  ): Promise<void> {
    await Promise.all([
      this.storage.delete(image.imageKey),
      this.storage.delete(image.thumbnailKey),
    ]);
  }

  // 10. Rollback newly uploaded files if database update fails
  async rollback(
    image: Pick<StoredImage, 'imageKey' | 'thumbnailKey'>,
  ): Promise<void> {
    await this.remove(image).catch(() => undefined);
  }

  // 11. Generate public image URLs
  async publicUrls(image: Pick<StoredImage, 'imageKey' | 'thumbnailKey'>) {
    return {
      imageUrl: this.storage.urlFor(image.imageKey),
      thumbnailUrl: this.storage.urlFor(image.thumbnailKey),
    };
  }
}
