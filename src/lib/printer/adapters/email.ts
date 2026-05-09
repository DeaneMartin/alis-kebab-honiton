import { Resend } from 'resend';
import { formatTextTicket, formatHtmlTicket } from '../format';
import type { KitchenTicket, PrinterAdapter, PrinterConfig, PrintResult } from '../types';

/**
 * Email fallback — emails the formatted ticket to a kitchen inbox. The
 * staff reads it on the kitchen tablet/PC and prints manually if needed.
 * Useful as a backup, or for restaurants without a connected printer.
 */
export const emailAdapter: PrinterAdapter = {
  provider: 'email',
  async print(ticket: KitchenTicket, cfg: PrinterConfig): Promise<PrintResult> {
    if (!cfg.email_to) {
      return { ok: false, provider: 'email', message: 'Kitchen email not configured' };
    }
    if (!process.env.RESEND_API_KEY) {
      return { ok: false, provider: 'email', message: 'RESEND_API_KEY missing' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.EMAIL_FROM || "Ali's Kebab House <orders@aliskebabhoniton.co.uk>";

    try {
      const { error } = await resend.emails.send({
        from,
        to: cfg.email_to,
        subject: `🧾 KITCHEN — ${ticket.fulfilment.toUpperCase()} #${ticket.order_number}`,
        text: formatTextTicket(ticket, cfg.paper_width || 42, cfg.store_header),
        html: formatHtmlTicket(ticket, cfg.store_header),
      });
      if (error) return { ok: false, provider: 'email', message: error.message };
      return { ok: true, provider: 'email', message: `Emailed kitchen at ${cfg.email_to}` };
    } catch (err) {
      return { ok: false, provider: 'email', message: err instanceof Error ? err.message : 'Email send failed' };
    }
  },
};
