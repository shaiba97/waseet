import { Controller, Post, Body } from '@nestjs/common';
import { EventBridgeService, type EntityEvent } from './event-bridge.service';

@Controller('events')
export class EventsRelayController {
  constructor(private readonly bridge: EventBridgeService) {}

  @Post('relay')
  relay(@Body() event: EntityEvent): void {
    this.bridge.emit(event);
  }
}