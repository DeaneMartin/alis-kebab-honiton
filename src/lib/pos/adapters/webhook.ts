import type { POSAdapter, POSAdapterConfig, POSOrder, POSResult } from '../types';

/**
 * Generic webhook adapter — POSTs the order JSON to a URL the restaurant
 * controls (Zapier, Make, n8n, custom endpoint, kitchen printer service, …).
 * Optional Bearer token via config.api_key.
 */
export const webhookAdapter: POSAdapter = {
  provider: 'webhook',
  async push(order: POSOrder, config: POSAdapterConfig): Promise<POSResult> {
    if (!config.webhook_url) {
      return {
        ok: false,
        pos_status: 'failed',
        message: 'Webhook URL not configured',
      };
    }

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (config.api_key) headers.Authorization = `Bearer ${config.api_key}`;

      const res = await fetch(config.webhook_url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ source: 'alis-kebab', order }),
      });

      const text = await res.text();
      if (!res.ok) {
        return {
          ok: false,
          pos_status: 'failed',
          message: `Webhook returned ${res.status}: ${text.slice(0, 200)}`,
        };
      }

      let parsed: unknown = text;
      try { parsed = JSON.parse(text); } catch { /* keep text */ }

      return {
        ok: true,
        pos_status: 'sent',
        pos_order_id: typeof parsed === 'object' && parsed && 'id' in parsed
          ? String((parsed as Record<string, unknown>).id)
          : null,
        message: 'Webhook accepted',
        raw: parsed,
      };
    } catch (err) {
      return {
        ok: false,
        pos_status: 'failed',
        message: err instanceof Error ? err.message : 'Webhook delivery failed',
      };
    }
  },
};
