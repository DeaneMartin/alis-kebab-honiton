import { formatEscPos } from '../format';
import type { KitchenTicket, PrinterAdapter, PrinterConfig, PrintResult } from '../types';

/**
 * Direct ESC/POS over TCP (most network kitchen printers listen on port 9100).
 * Fastest + free, but requires the printer to be reachable from the server,
 * which usually means the restaurant exposes it via a Cloudflare Tunnel or
 * similar. Otherwise use PrintNode.
 *
 * Uses Node's `net` module — only runs in Node runtime, not Edge.
 */
export const tcpAdapter: PrinterAdapter = {
  provider: 'tcp',
  async print(ticket: KitchenTicket, cfg: PrinterConfig): Promise<PrintResult> {
    if (!cfg.tcp_host) {
      return { ok: false, provider: 'tcp', message: 'TCP host not configured' };
    }
    const port = cfg.tcp_port || 9100;
    const bytes = formatEscPos(ticket, cfg.paper_width || 42, cfg.store_header);
    const copies = cfg.print_copies || 1;

    // Lazy-load `net` so this file is safe to import in environments without it.
    let net: typeof import('net');
    try {
      net = await import('net');
    } catch {
      return { ok: false, provider: 'tcp', message: 'Node `net` module unavailable in this runtime' };
    }

    return new Promise<PrintResult>((resolve) => {
      try {
        const sock = net.createConnection({ host: cfg.tcp_host!, port, timeout: 5000 });
        sock.on('connect', () => {
          for (let i = 0; i < copies; i++) sock.write(bytes);
          sock.end();
        });
        sock.on('end', () => resolve({ ok: true, provider: 'tcp', message: `Sent ${bytes.length}B × ${copies} to ${cfg.tcp_host}:${port}` }));
        sock.on('error', (err) => resolve({ ok: false, provider: 'tcp', message: err.message }));
        sock.on('timeout', () => {
          sock.destroy();
          resolve({ ok: false, provider: 'tcp', message: `Timeout connecting to ${cfg.tcp_host}:${port}` });
        });
      } catch (err) {
        resolve({ ok: false, provider: 'tcp', message: err instanceof Error ? err.message : 'TCP error' });
      }
    });
  },
};
