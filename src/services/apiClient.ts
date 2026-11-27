import { settingsService } from './settingsService';

const REQUEST_TIMEOUT_MS = 4500;

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  timestamp: string;
}

function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

async function fetchWithTimeout(
  url: string,
  options?: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  async getBaseUrl(): Promise<string | null> {
    const settings = await settingsService.getSettings();
    const cleaned = normalizeBaseUrl(settings.apiBaseUrl ?? '');
    return cleaned.length > 0 ? cleaned : null;
  },

  async request<T>(
    path: string,
    options?: RequestInit,
    overrideBaseUrl?: string,
  ): Promise<T | null> {
    const baseUrl = overrideBaseUrl
      ? normalizeBaseUrl(overrideBaseUrl)
      : await this.getBaseUrl();

    if (!baseUrl) {
      return null;
    }

    const response = await fetchWithTimeout(`${baseUrl}${path}`, options);
    const data = (await response.json().catch(() => ({}))) as T & {
      message?: string;
    };

    if (!response.ok) {
      const err = new Error(data.message || `Erro HTTP ${response.status}`);
      (err as Error & { status?: number }).status = response.status;
      throw err;
    }

    return data;
  },

  async checkHealth(overrideBaseUrl?: string): Promise<HealthResponse> {
    const baseUrl = overrideBaseUrl
      ? normalizeBaseUrl(overrideBaseUrl)
      : await this.getBaseUrl();

    if (!baseUrl) {
      throw new Error('Informe a URL do servidor antes de testar.');
    }

    const response = await this.request<HealthResponse>(
      '/health',
      { method: 'GET' },
      baseUrl,
    );

    if (!response || response.status !== 'ok') {
      throw new Error('Resposta inesperada do servidor.');
    }

    return response;
  },
};
