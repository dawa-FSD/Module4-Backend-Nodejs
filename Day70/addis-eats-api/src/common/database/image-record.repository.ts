import { Injectable, NotFoundException } from "@nestjs/common";
import type { StoredImage } from "../../upload/uploads.service.js";

export type ImageOwnerType = "restaurant" | "dish";

export interface ImageRecord {
  id: number;
  image: StoredImage | null;
}

@Injectable()
export class ImageRecordRepository {
  private readonly records: Record<ImageOwnerType, Map<number, ImageRecord>> = {
    restaurant: new Map([[1, { id: 1, image: null }]]),
    dish: new Map([[1, { id: 1, image: null }]])
  };

  async replace(type: ImageOwnerType, id: number, image: StoredImage): Promise<StoredImage | null> {
    const record = this.records[type].get(id);
    if (!record) throw new NotFoundException(`${type} not found`);

    const oldImage = record.image;
    record.image = image;
    return oldImage;
  }

  async find(type: ImageOwnerType, id: number): Promise<ImageRecord> {
    const record = this.records[type].get(id);
    if (!record) throw new NotFoundException(`${type} not found`);
    return record;
  }
}
