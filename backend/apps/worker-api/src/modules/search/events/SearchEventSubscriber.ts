import type { ISearchEvent } from '../interfaces/ISearchEvent';

/**
 * Interface contract for event-driven Search Event Subscribers.
 */
export interface ISearchEventSubscriber {
  subscribe(eventType: string, handler: (event: ISearchEvent) => Promise<void>): void;
  unsubscribe(eventType: string, handler: (event: ISearchEvent) => Promise<void>): void;
  handleEvent(event: ISearchEvent): Promise<void>;
}

/**
 * Placeholder implementation of SearchEventSubscriber.
 */
export class SearchEventSubscriber implements ISearchEventSubscriber {
  private handlers = new Map<string, Array<(event: ISearchEvent) => Promise<void>>>();

  public subscribe(eventType: string, handler: (event: ISearchEvent) => Promise<void>): void {
    const list = this.handlers.get(eventType) || [];
    list.push(handler);
    this.handlers.set(eventType, list);
  }

  public unsubscribe(eventType: string, handler: (event: ISearchEvent) => Promise<void>): void {
    const list = this.handlers.get(eventType);
    if (!list) return;
    this.handlers.set(
      eventType,
      list.filter((h) => h !== handler),
    );
  }

  public async handleEvent(event: ISearchEvent): Promise<void> {
    const list = this.handlers.get(event.eventName) || [];
    for (const handler of list) {
      await handler(event);
    }
  }
}
