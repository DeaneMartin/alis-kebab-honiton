/**
 * Kitchen printer types. Distinct from POS adapters (which are systems of
 * record): a kitchen printer adapter generates a paper ticket the chef sees.
 */

export type PrinterProvider =
  | 'disabled'
  | 'printnode'
  | 'tcp'      // direct ESC/POS over TCP (port 9100)
  | 'webhook'  // generic JSON webhook (Make / Zapier / custom)
  | 'email';   // HTML ticket emailed to the kitchen

export interface PrinterConfig {
  provider: PrinterProvider;

  // PrintNode
  printnode_api_key?: string;
  printnode_printer_id?: number;

  // TCP / network printer
  tcp_host?: string;
  tcp_port?: number;

  // Webhook
  webhook_url?: string;
  webhook_token?: string;

  // Email
  email_to?: string;

  // Cosmetics
  print_copies?: number;       // default 1
  paper_width?: 32 | 42 | 48;  // chars per line, default 42 (80mm)
  store_header?: string;       // override store name on ticket
  print_qr?: boolean;
}

export interface KitchenTicket {
  internal_order_id: string;
  order_number: string;
  fulfilment: 'collection' | 'delivery';
  placed_at: string;        // ISO
  ready_at?: string | null; // ISO — best-effort ETA

  customer_name: string;
  customer_phone?: string | null;
  delivery_address?: string | null;

  items: Array<{
    quantity: number;
    name: string;
    variant?: string | null;
    options?: string[];   // ["Sauce: Garlic", "Spice: Hot"]
    addons?: string[];    // ["Extra Cheese", "Extra Meat (2x)"]
    notes?: string | null;
  }>;

  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;

  payment_method: 'card' | 'cash' | 'wallet';
  payment_status: 'pending' | 'paid' | 'failed';
  payment_label: string;    // "PAID by card" | "CASH on collection"

  allergy_note?: string | null;
  notes?: string | null;
}

export interface PrintResult {
  ok: boolean;
  provider: PrinterProvider;
  message?: string;
  raw?: unknown;
}

export interface PrinterAdapter {
  provider: PrinterProvider;
  print(ticket: KitchenTicket, config: PrinterConfig): Promise<PrintResult>;
}
