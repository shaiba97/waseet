import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EventBridgeService, type EntityEvent } from './event-bridge.service';

@Injectable()
export class EntityEventsService {
  constructor(
    private readonly bridge: EventBridgeService,
    private readonly http: HttpService,
  ) {}

  async emit(event: EntityEvent): Promise<void> {
    this.bridge.emit(event);

    const peerUrl = process.env.PEER_EVENTS_URL;
    if (peerUrl) {
      try {
        await firstValueFrom(this.http.post(peerUrl, event));
      } catch {}
    }
  }
}