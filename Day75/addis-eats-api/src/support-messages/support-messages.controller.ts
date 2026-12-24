
import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { CreateSupportMessageDto } from './dto/create-support-message.dto.js';
import { SupportMessagesService } from './support-messages.service.js';

@ApiTags('Support Messages')
@Controller('support-messages')
export class SupportMessagesController {
  constructor(
    private readonly supportMessagesService: SupportMessagesService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a customer support message' })
  @ApiCreatedResponse({
    description: 'Support message received successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid support message data',
  })
  create(@Body() dto: CreateSupportMessageDto) {
    return this.supportMessagesService.create(dto.message);
  }
}
