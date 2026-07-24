import type { ISearchEvent } from '../interfaces/ISearchEvent';

/**
 * Dispatches search engine events to internal/external listeners.
 * 
 * TODO: Setup worker queues integration inside event dispatcher in Sprint 2.
 */
export class SearchEventDispatcher {
  public dispatch(event: ISearchEvent): void {
    // TODO: Publish event records to pub/sub triggers
    console.log(`[SearchEventDispatcher] Dispatched event ${event.eventName}`);
  }
}
