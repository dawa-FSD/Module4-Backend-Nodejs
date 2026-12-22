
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
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';

import { UploadsService } from '../upload/uploads.service.js';
import { MAX_FILE_SIZE } from '../upload/image.constants.js';
import { ImageRecordRepository } from '../common/database/image-record.repository.js';
import { CheckPolicy } from '../common/policies/check-policy.decorator.js';
import { PolicyGuard } from '../common/policies/policy.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@ApiTags('Dishes')
@ApiBearerAuth()
@Controller('dishes')
@UseGuards(JwtAuthGuard, PolicyGuard)
export class DishesController {
  constructor(
    private readonly uploads: UploadsService,
    private readonly records: ImageRecordRepository,
  ) {}

  @Post(':id/image')
  @CheckPolicy('manage')
  @ApiOperation({ summary: 'Upload a dish image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'JPEG, PNG or WEBP image',
        },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse({
    description: 'Dish image uploaded successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid dish ID, file type or file size',
  })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Manage permission required' })
  @ApiNotFoundResponse({ description: 'Dish image record not found' })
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
        'dish' as 'restaurant' | 'dish',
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
