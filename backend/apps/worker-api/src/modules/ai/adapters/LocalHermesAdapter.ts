// src/modules/ai/adapters/LocalHermesAdapter.ts
//
// Standalone Mode Local Adapter for Hermes AI Service.
// Used when HERMES_SERVICE binding is unavailable (downstream Worker not deployed).
// Returns graceful 503 responses instead of crashing the application.
//
// To switch back to distributed mode:
//   1. Uncomment the HERMES_SERVICE binding in wrangler.jsonc
//   2. The AIContainer/routes will automatically route to RemoteHermesServiceAdapter
//
import { IHermesService } from '../services/IHermesService';

export class LocalHermesAdapter implements IHermesService {
  /**
   * Standalone mode fallback for AI text generation.
   * Throws a structured error that controllers catch and convert to 503.
   * Never crashes the application.
   */
  public async generate(prompt: string, _temperature = 0.7): Promise<string> {
    throw new StandaloneServiceUnavailableError(
      'HERMES_SERVICE',
      'AI content generation is unavailable in standalone mode. Deploy the Hermes AI Worker and enable the HERMES_SERVICE binding in wrangler.jsonc to enable this feature.',
    );
  }
}

/**
 * Structured error thrown by local adapters when a downstream service is unavailable.
 * Used to distinguish "expected unavailability in standalone mode" from unexpected errors.
 */
export class StandaloneServiceUnavailableError extends Error {
  public readonly serviceBinding: string;
  public readonly statusCode = 503;

  constructor(serviceBinding: string, message: string) {
    super(message);
    this.name = 'StandaloneServiceUnavailableError';
    this.serviceBinding = serviceBinding;
  }
}
