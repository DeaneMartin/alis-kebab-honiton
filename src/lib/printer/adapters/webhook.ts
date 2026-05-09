import { escPosBase64, formatTextTicket, formatHtmlTicket } from '../format';
import type { KitchenTicket, PrinterAdapter, PrinterConfig, PrintResult } from '../types';

/**
 * Generic JSON webhook — POSTs the ticket as plain text + HTML + base64 ESC/POS
 * bytes to a URL the restaurant controls (Make / Zapier / a Raspberry Pi
 * receiver / a custom service). They pick whichever payload they want to
 * forward to their own printer.
 */
export const webhookAdapter: PrinterAdapter = {
  provider: 'webhook',
  async print(ticket: KitchenTicket, cfg: PrinterConfig): Promise<PrintResult> {
    if (!cfg.webhook_url) {
      return { ok: false, provider: 'webhook', message: 'Webhook URL not configured' };
    }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (cfg.webhook_token) headers.Authorization = `Bearer ${cfg.webhook_token}`;

    const payload = {
      source: 'alis-kebab',
      ticket,
      formats: {
        text: formatTextTicket(ticket, cfg.paper_width || 42, cfg.store_header),
        html: formatHtmlTicket(ticket, cfg.store_header),
        escpos_base64: escPosBase64(ticket, cfg.paper_width || 42, cfg.store_header),
      },
      copies: cfg.print_copies || 1,
    };

    try {
      const res = await fetch(cfg.webhook_url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text();
        return { ok: false, provider: 'webhook', message: `Webhook ${res.status}: ${text.slice(0, 200)}` };
      }
      return { ok: true, provider: 'webhook', message: 'Webhook accepted' };
    } catch (err) {
      return { ok: false, provider: 'webhook', message: err instanceof Error ? err.message : 'Webhook send failed' };
    }
  },
};
