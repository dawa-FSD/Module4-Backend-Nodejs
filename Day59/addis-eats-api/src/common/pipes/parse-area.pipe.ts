import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export type Area = 'BOLE';

@Injectable()
export class ParseAreaPipe implements PipeTransform<string, Area> {
  transform(value: string): Area {
    if (typeof value !== 'string' || value.trim().toUpperCase() !== 'BOLE') {
      throw new BadRequestException(
        `Invalid area "${value}". Only BOLE is accepted.`,
      );
    }

    return 'BOLE';
  }
}
