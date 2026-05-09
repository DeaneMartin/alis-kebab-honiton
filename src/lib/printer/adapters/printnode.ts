import { escPosBase64 } from '../format';
import type { KitchenTicket, PrinterAdapter, PrinterConfig, PrintResult } from '../types';

/**
 * PrintNode (https://www.printnode.com/) — install their tiny client on a Mac
 * or PC at the restaurant, plug a USB / network printer in, paste the API key
 * and printer ID into our admin settings. We POST raw ESC/POS bytes (base64),
 * PrintNode's cloud relays them to the printer over the local LAN client.
 *
 * Most universal "no IT person" option — works with any ESC/POS thermal printer.
 */
export const printnodeAdapter: PrinterAdapter = {
  provider: 'printnode',
  async print(ticket: KitchenTicket, cfg: PrinterConfig): Promise<PrintResult> {
    if (!cfg.printnode_api_key || !cfg.printnode_printer_id) {
      return { ok: false, provider: 'printnode', message: 'Missing PrintNode API key or printer ID' };
    }

    const auth = Buffer.from(`${cfg.printnode_api_key}:`).toString('base64');
    const body = {
      printerId: cfg.printnode_printer_id,
      title: `Order ${ticket.order_number}`,
      contentType: 'raw_base64',
      content: escPosBase64(ticket, cfg.paper_width || 42, cfg.store_header),
      source: "alis-kebab.co.uk",
      qty: cfg.print_copies || 1,
    };

    try {
      const res = await fetch('https://api.printnode.com/printjobs', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      if (!res.ok) {
        return { ok: false, provider: 'printnode', message: `PrintNode ${res.status}: ${text.slice(0, 200)}` };
      }
      return { ok: true, provider: 'printnode', message: `Job queued (id ${text})`, raw: text };
    } catch (err) {
      return { ok: false, provider: 'printnode', message: err instanceof Error ? err.message : 'PrintNode fetch failed' };
    }
  },
};
