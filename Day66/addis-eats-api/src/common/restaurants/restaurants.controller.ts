import {
  Controller,
  Post,
  Param,
  ParseIntPipe,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UploadsService } from '../../upload/uploads.service.js';
import { MAX_FILE_SIZE } from '../../upload/image.constants.js';
import { ImageRecordRepository } from '../database/image-record.repository.js';
import { CheckPolicy } from '../policies/check-policy.decorator.js';
import { PolicyGuard } from '../policies/policy.guard.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';

@Controller('restaurants')
@UseGuards(JwtAuthGuard, PolicyGuard)
export class RestaurantsController {
  constructor(
    private readonly uploads: UploadsService,
    private readonly records: ImageRecordRepository,
  ) {}

  @Post(':id/image')
  @CheckPolicy('manage')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    }),
  )
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const stored = await this.uploads.store(file);

    let oldImage;
    try {
      oldImage = await this.records.replace(
        'restaurant' as 'restaurant' | 'dish',
        id,
        stored,
      );
    } catch (error) {
      await this.uploads.rollback(stored);
      throw error;
    }

    if (oldImage) await this.uploads.remove(oldImage);

    return {
      id,
      ...stored,
      ...(await this.uploads.publicUrls(stored)),
    };
  }
}
