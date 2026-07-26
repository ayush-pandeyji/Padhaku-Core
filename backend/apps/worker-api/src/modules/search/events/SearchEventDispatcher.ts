import type { ISearchEvent } from '../interfaces/ISearchEvent';
import type { ISearchEventSubscriber } from './SearchEventSubscriber';

/**
 * Dispatches search engine events to internal/external subscribers.
 * Follows event-driven indexing architecture guidelines.
 */
export class SearchEventDispatcher {
  private subscribers: ISearchEventSubscriber[] = [];

  constructor(private readonly queue?: Queue<any>) {}

  public registerSubscriber(subscriber: ISearchEventSubscriber): void {
    this.subscribers.push(subscriber);
  }

  public async dispatch(event: ISearchEvent): Promise<void> {
    if (this.queue) {
      try {
        await this.queue.send(event);
      } catch (err) {
        console.error(
          `[SearchEventDispatcher Queue Error] Failed to publish event: ${(err as Error).message}`,
        );
      }
    }
    for (const subscriber of this.subscribers) {
      await subscriber.handleEvent(event);
    }
  }
}
