import type { ISearchEvent } from '../interfaces/ISearchEvent';
import type { ISearchEventSubscriber } from './SearchEventSubscriber';

/**
 * Dispatches search engine events to internal/external subscribers.
 * Follows event-driven indexing architecture guidelines.
 */
export class SearchEventDispatcher {
  private subscribers: ISearchEventSubscriber[] = [];

  public registerSubscriber(subscriber: ISearchEventSubscriber): void {
    this.subscribers.push(subscriber);
  }

  public async dispatch(event: ISearchEvent): Promise<void> {
    // TODO: Publish event records to pub/sub triggers or Cloudflare Queues in Sprint 2
    for (const subscriber of this.subscribers) {
      await subscriber.handleEvent(event);
    }
  }
}
