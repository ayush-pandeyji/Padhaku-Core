import { describe, expect, it, vi } from 'vitest';
import { SearchEventDispatcher } from '../events/SearchEventDispatcher';
import { SearchEventSubscriber } from '../events/SearchEventSubscriber';
import { SearchEventType, type ISearchEvent } from '../interfaces/ISearchEvent';

describe('Search Event Bus Architecture', () => {
  it('should register subscriber and receive dispatched events', async () => {
    const subscriber = new SearchEventSubscriber();
    const dispatcher = new SearchEventDispatcher();
    dispatcher.registerSubscriber(subscriber);

    const handler = vi.fn();
    subscriber.subscribe(SearchEventType.CONTENT_PUBLISHED, handler);

    const event: ISearchEvent = {
      eventId: 'evt_1',
      eventName: SearchEventType.CONTENT_PUBLISHED,
      entityType: 'note',
      entityId: 'note_100',
      timestamp: Date.now(),
      action: 'publish',
      metadata: { title: 'New Note Published' },
    };

    await dispatcher.dispatch(event);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(event);
  });

  it('should support unsubscribing from event topics', async () => {
    const subscriber = new SearchEventSubscriber();
    const handler = vi.fn();

    subscriber.subscribe(SearchEventType.ASSIGNMENT_UPDATED, handler);
    subscriber.unsubscribe(SearchEventType.ASSIGNMENT_UPDATED, handler);

    const event: ISearchEvent = {
      eventId: 'evt_2',
      eventName: SearchEventType.ASSIGNMENT_UPDATED,
      entityType: 'assignment',
      entityId: 'assign_200',
      timestamp: Date.now(),
      action: 'update',
    };

    await subscriber.handleEvent(event);
    expect(handler).not.toHaveBeenCalled();
  });
});
