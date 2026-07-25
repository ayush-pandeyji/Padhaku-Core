// src/lib/service-factory.ts
//
// ServiceFactory - Central Dependency Resolution for Standalone Mode.
//
// This factory determines, at request time, whether to use:
//   A) RemoteXxxAdapter  - when the Cloudflare Service Binding is present (distributed mode)
//   B) LocalXxxAdapter   - when the binding is absent (standalone mode)
//
// Adding/removing a service binding in wrangler.jsonc is the ONLY change needed
// to switch between modes. Zero business logic changes required.
//

import { RemoteHermesServiceAdapter } from '../modules/ai/adapters/RemoteHermesServiceAdapter';
import { LocalHermesAdapter } from '../modules/ai/adapters/LocalHermesAdapter';
import { IHermesService } from '../modules/ai/services/IHermesService';
import { GeminiService } from '../modules/ai/gateway/GeminiService';
import { Logger } from './logger/logger.service';

import { RemoteSearchServiceAdapter } from '../modules/search/adapters/RemoteSearchServiceAdapter';
import { LocalSearchAdapter } from '../modules/search/adapters/LocalSearchAdapter';
import { ISearchService } from '../modules/search/services/ISearchService';

import { RemoteCmsServiceAdapter } from '../cms/adapters/RemoteCmsServiceAdapter';
import { LocalCMSAdapter } from '../cms/adapters/LocalCMSAdapter';
import { ICmsService } from '../cms/services/ICmsService';

import { RemoteNotificationServiceAdapter } from '../modules/notification/adapters/RemoteNotificationServiceAdapter';
import { LocalNotificationAdapter } from '../modules/notification/adapters/LocalNotificationAdapter';
import { INotificationService } from '../modules/notification/services/INotificationService';

import { RemoteRecommendationServiceAdapter } from '../modules/recommendation/adapters/RemoteRecommendationServiceAdapter';
import { LocalRecommendationAdapter } from '../modules/recommendation/adapters/LocalRecommendationAdapter';
import { IRecommendationService } from '../modules/recommendation/services/IRecommendationService';

export class ServiceFactory {
  /**
   * Resolves the AI/Hermes service.
   *
   * Distributed mode: HERMES_SERVICE binding → RemoteHermesServiceAdapter (Worker fetch)
   * Standalone mode:  GEMINI_API_KEY present → GeminiService (direct Gemini API)
   *                   No key                → LocalHermesAdapter (503 stub)
   */
  static getHermesService(env: any): IHermesService {
    if (env?.HERMES_SERVICE) {
      return new RemoteHermesServiceAdapter(env.HERMES_SERVICE);
    }
    if (env?.GEMINI_API_KEY) {
      return new GeminiService(env.GEMINI_API_KEY, Logger);
    }
    return new LocalHermesAdapter();
  }

  /**
   * Resolves the Search service.
   *
   * Distributed mode: SEARCH_SERVICE binding → RemoteSearchServiceAdapter (Worker fetch)
   * Standalone mode:  Routes directly to D1 via LocalSearchAdapter
   */
  static getSearchService(env: any): ISearchService {
    if (env?.SEARCH_SERVICE) {
      return new RemoteSearchServiceAdapter(env.SEARCH_SERVICE);
    }
    return new LocalSearchAdapter(env);
  }

  /**
   * Resolves the CMS service.
   *
   * Distributed mode: CMS_SERVICE binding → RemoteCmsServiceAdapter (Worker fetch)
   * Standalone mode:  Writes directly to D1 via LocalCMSAdapter
   */
  static getCmsService(env: any): ICmsService {
    if (env?.CMS_SERVICE) {
      return new RemoteCmsServiceAdapter(env.CMS_SERVICE);
    }
    return new LocalCMSAdapter(env?.DB);
  }

  /**
   * Resolves the Notification service.
   *
   * Distributed mode: NOTIFICATION_SERVICE binding → RemoteNotificationServiceAdapter (Worker fetch)
   * Standalone mode:  Enqueues jobs via NOTIFICATIONS_QUEUE or graceful no-op
   */
  static getNotificationService(env: any): INotificationService {
    if (env?.NOTIFICATION_SERVICE) {
      return new RemoteNotificationServiceAdapter(env.NOTIFICATION_SERVICE);
    }
    return new LocalNotificationAdapter(env?.NOTIFICATIONS_QUEUE);
  }

  /**
   * Resolves the Recommendation service.
   *
   * Distributed mode: RECOMMENDATION_SERVICE binding → RemoteRecommendationServiceAdapter (Worker fetch)
   * Standalone mode:  Returns empty recommendations (LocalRecommendationAdapter)
   */
  static getRecommendationService(env: any): IRecommendationService {
    if (env?.RECOMMENDATION_SERVICE) {
      return new RemoteRecommendationServiceAdapter(env.RECOMMENDATION_SERVICE);
    }
    return new LocalRecommendationAdapter();
  }
}
