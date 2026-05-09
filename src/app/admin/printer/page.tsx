'use client';

import { useEffect, useState } from 'react';
import { Printer, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import type { PrinterConfig, PrinterProvider } from '@/lib/printer/types';

const PROVIDER_LABELS: Record<PrinterProvider, string> = {
  disabled: '🚫 Disabled',
  printnode: '☁️ PrintNode (recommended)',
  tcp: '🔌 Direct network printer (TCP/9100)',
  webhook: '🔗 Webhook (Make/Zapier/custom)',
  email: '✉️ Email fallback',
};

export default function PrinterSettingsPage() {
  const [cfg, setCfg] = useState<PrinterConfig>({ provider: 'disabled' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    fetch('/api/admin/printer')
      .then((r) => r.json())
      .then((d) => { if (d.config) setCfg(d.config); })
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    const res = await fetch('/api/admin/printer', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cfg),
    });
    setSaving(false);
    if (res.ok) {
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2000);
    } else {
      const data = await res.json();
      alert(data.error || 'Failed to save');
    }
  };

  const test = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await fetch('/api/admin/printer/test', { method: 'POST' });
    const data = await res.json();
    setTesting(false);
    setTestResult({ ok: !!data.ok, message: data.message || (data.ok ? 'Sent' : 'Failed') });
  };

  if (loading) {
    return <p className="text-warm-light">Loading printer settings…</p>;
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Printer className="h-6 w-6 text-brand-500" />
          Kitchen printer
        </h1>
        <p className="mt-1 text-sm text-warm-light">
          The chef gets a printed ticket the moment a paid order lands. Pick your setup below.
        </p>
      </div>

      {/* Provider picker */}
      <section className="card p-6 space-y-4">
        <label className="block text-sm font-semibold mb-1">Printer setup</label>
        <div className="grid sm:grid-cols-2 gap-2">
          {(Object.entries(PROVIDER_LABELS) as [PrinterProvider, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setCfg({ ...cfg, provider: key })}
              className={`rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors ${
                cfg.provider === key
                  ? 'border-brand-500 bg-brand-50 text-brand-500'
                  : 'border-warm-dark/10 hover:border-warm-dark/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* PrintNode fields */}
      {cfg.provider === 'printnode' && (
        <section className="card p-6 space-y-4">
          <h2 className="font-semibold">PrintNode setup</h2>
          <p className="text-sm text-warm-light">
            Install the PrintNode client on a Mac/PC at the shop, plug your kitchen printer in,
            create an API key at <a className="underline" href="https://app.printnode.com/account/api" target="_blank" rel="noreferrer">app.printnode.com/account/api</a>,
            then list printers via <code className="text-xs">GET /printers</code> to find the ID.
          </p>
          <Field label="API key" value={cfg.printnode_api_key || ''} onChange={(v) => setCfg({ ...cfg, printnode_api_key: v })} placeholder="3MK..." />
          <Field label="Printer ID" type="number" value={cfg.printnode_printer_id?.toString() || ''} onChange={(v) => setCfg({ ...cfg, printnode_printer_id: v ? Number(v) : undefined })} placeholder="e.g. 12345678" />
        </section>
      )}

      {/* TCP fields */}
      {cfg.provider === 'tcp' && (
        <section className="card p-6 space-y-4">
          <h2 className="font-semibold">Network printer (TCP/9100)</h2>
          <p className="text-sm text-warm-light">
            For Epson TM-* / Star Micronics / any ESC/POS printer that listens on port 9100.
            The host must be reachable from this server (usually exposed via a Cloudflare Tunnel
            or similar — talk to the developer if unsure).
          </p>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2"><Field label="Host" value={cfg.tcp_host || ''} onChange={(v) => setCfg({ ...cfg, tcp_host: v })} placeholder="printer.example.com or 192.168.1.50" /></div>
            <Field label="Port" type="number" value={cfg.tcp_port?.toString() || '9100'} onChange={(v) => setCfg({ ...cfg, tcp_port: v ? Number(v) : 9100 })} />
          </div>
        </section>
      )}

      {/* Webhook fields */}
      {cfg.provider === 'webhook' && (
        <section className="card p-6 space-y-4">
          <h2 className="font-semibold">Generic webhook</h2>
          <p className="text-sm text-warm-light">
            We POST a JSON payload (text + HTML + raw ESC/POS base64) to your URL.
            Plug into Make, Zapier, n8n, or a Pi.
          </p>
          <Field label="Webhook URL" value={cfg.webhook_url || ''} onChange={(v) => setCfg({ ...cfg, webhook_url: v })} placeholder="https://hook.your-service.com/aliskebab" />
          <Field label="Bearer token (optional)" value={cfg.webhook_token || ''} onChange={(v) => setCfg({ ...cfg, webhook_token: v })} placeholder="Authorization header" />
        </section>
      )}

      {/* Email fields */}
      {cfg.provider === 'email' && (
        <section className="card p-6 space-y-4">
          <h2 className="font-semibold">Email tickets to the kitchen</h2>
          <p className="text-sm text-warm-light">Requires a working <code className="text-xs">RESEND_API_KEY</code> in env.</p>
          <Field label="Kitchen email" type="email" value={cfg.email_to || ''} onChange={(v) => setCfg({ ...cfg, email_to: v })} placeholder="kitchen@aliskebabhoniton.co.uk" />
        </section>
      )}

      {/* Cosmetics */}
      {cfg.provider !== 'disabled' && (
        <section className="card p-6 space-y-4">
          <h2 className="font-semibold">Ticket layout</h2>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Copies" type="number" value={cfg.print_copies?.toString() || '1'} onChange={(v) => setCfg({ ...cfg, print_copies: v ? Number(v) : 1 })} />
            <div>
              <label className="block text-sm font-semibold mb-1">Paper width</label>
              <select
                className="input-field"
                value={cfg.paper_width || 42}
                onChange={(e) => setCfg({ ...cfg, paper_width: Number(e.target.value) as 32 | 42 | 48 })}
              >
                <option value={32}>32 chars (58mm)</option>
                <option value={42}>42 chars (80mm)</option>
                <option value={48}>48 chars (80mm wide)</option>
              </select>
            </div>
            <Field label="Header line" value={cfg.store_header || ''} onChange={(v) => setCfg({ ...cfg, store_header: v })} placeholder="ALI'S KEBAB HOUSE" />
          </div>
        </section>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3 items-center">
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Save'}
        </button>
        {cfg.provider !== 'disabled' && (
          <button onClick={test} disabled={testing} className="btn-secondary">
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
            {testing ? 'Sending test…' : 'Send test ticket'}
          </button>
        )}
        {savedFlash && (
          <span className="inline-flex items-center gap-1 text-sm text-green-600">
            <CheckCircle2 className="h-4 w-4" /> Saved
          </span>
        )}
      </div>

      {testResult && (
        <div
          className={`card p-4 flex items-start gap-3 ${
            testResult.ok ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}
        >
          {testResult.ok ? (
            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          )}
          <p className={`text-sm ${testResult.ok ? 'text-green-700' : 'text-red-700'}`}>
            {testResult.message}
          </p>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input-field" />
    </div>
  );
}
