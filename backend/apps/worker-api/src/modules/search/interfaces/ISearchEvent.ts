/**
 * Represents system search events triggered on new indexes or query activities.
 * 
 * TODO: Hook search event triggers to notification listeners in Sprint 2.
 */
export interface ISearchEvent {
  eventId: string;
  eventName: string;
  payload: Record<string, unknown>;
  timestamp: string;
}
