import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PrismaModule } from '@app/prisma';
import { NotificationsService } from './notifications.service';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsController } from './notifications.controller';
import { EventBridgeService } from './event-bridge.service';
import { EventsRelayController } from './events-relay.controller';
import { EntityEventsService } from './entity-events.service';

@Module({
  imports: [PrismaModule, HttpModule],
  controllers: [NotificationsController, EventsRelayController],
  providers: [NotificationsGateway, NotificationsService, EventBridgeService, EntityEventsService],
  exports: [NotificationsService, NotificationsGateway, EventBridgeService, EntityEventsService],
})
export class NotificationsModule {}
