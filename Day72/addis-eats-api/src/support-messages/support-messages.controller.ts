import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { CreateSupportMessageDto } from './dto/create-support-message.dto.js';
import { SupportMessagesService } from './support-messages.service.js';

@Controller('support-messages')
export class SupportMessagesController {
  constructor(
    private readonly supportMessagesService: SupportMessagesService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateSupportMessageDto) {
    return this.supportMessagesService.create(dto.message);
  }
}
