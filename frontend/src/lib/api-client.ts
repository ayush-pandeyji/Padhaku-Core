// src/lib/api-client.ts

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

export interface FetchOptions extends RequestInit {
  json?: Record<string, any>;
}

export async function apiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const url = `${BACKEND_URL}${endpoint}`;
  
  const headers = new Headers(options.headers || {});
  if (options.json && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Get mock token or active user session token if stored
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    body: options.json ? JSON.stringify(options.json) : options.body,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(errText || `API request failed with status: ${response.status}`);
  }

  // Handle stream checks or empty responses
  const contentType = response.headers.get('Content-Type');
  if (contentType && contentType.includes('application/json')) {
    return response.json() as Promise<T>;
  }
  return response.text() as unknown as T;
}

/**
 * Handles Server-Sent Events (SSE) AI streaming token-by-token.
 */
export async function streamAiResponse(
  endpoint: string,
  payload: Record<string, any>,
  onToken: (token: string) => void,
  onDone: () => void,
  onError: (err: Error) => void,
  signal?: AbortSignal,
) {
  try {
    const url = `${BACKEND_URL}${endpoint}`;
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Streaming failed with status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Readable stream not supported.');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      
      // Save last unfinished line back to buffer
      buffer = lines.pop() || '';

      for (const line of lines) {
        const cleaned = line.trim();
        if (!cleaned) continue;

        if (cleaned.startsWith('data: ')) {
          const dataContent = cleaned.replace('data: ', '');
          if (dataContent === '[DONE]') {
            onDone();
            return;
          }

          try {
            const parsed = JSON.parse(dataContent);
            if (parsed.token) {
              onToken(parsed.token);
            }
          } catch (e) {
            // Noise or heartbeat events ignore
          }
        }
      }
    }
    
    onDone();
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      onError(err as Error);
    }
  }
}
