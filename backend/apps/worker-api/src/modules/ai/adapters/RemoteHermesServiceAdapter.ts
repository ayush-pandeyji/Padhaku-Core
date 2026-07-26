import type { Fetcher } from '@cloudflare/workers-types';
import type { IHermesService } from '../services/IHermesService';

export class RemoteHermesServiceAdapter implements IHermesService {
  constructor(private readonly fetcher: Fetcher) {}

  public async generate(prompt: string, temperature = 0.7): Promise<string> {
    const res = await this.fetcher.fetch('http://hermes-service/v1/ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, temperature }),
    });
    if (!res.ok) {
      throw new Error(`RemoteHermesService error: ${res.statusText}`);
    }
    const body = (await res.json()) as any;
    if (body && typeof body === 'object' && 'data' in body) {
      return body.data as string;
    }
    return body as string;
  }
}
