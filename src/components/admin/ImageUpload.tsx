'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Upload, X, Loader2, ImageIcon } from 'lucide-react';

export function ImageUpload({
  value,
  onChange,
  folder = 'products',
  label,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder?: 'products' | 'categories' | 'logos';
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', folder);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) upload(f);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (f) upload(f);
  }

  return (
    <div>
      {label && <label className="block text-sm font-semibold mb-2">{label}</label>}

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`relative aspect-[4/3] rounded-2xl border-2 border-dashed overflow-hidden transition-colors ${
          drag ? 'border-brand-500 bg-brand-50' : 'border-warm-dark/15 bg-warm-cream hover:border-warm-dark/25'
        }`}
      >
        {value ? (
          <>
            <Image src={value} alt="" fill sizes="400px" className="object-cover" />
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); onChange(null); }}
              className="absolute top-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-warm-dark shadow-md hover:bg-red-500 hover:text-white transition-colors"
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-white/95 text-warm-dark px-3 py-1.5 text-xs font-semibold shadow-md hover:bg-brand-500 hover:text-white transition-colors"
            >
              <Upload className="h-3 w-3" /> Replace
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-warm-light hover:text-warm-dark transition-colors"
          >
            {uploading ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="text-sm font-medium">Uploading…</span>
              </>
            ) : (
              <>
                <ImageIcon className="h-10 w-10 opacity-50" />
                <span className="text-sm font-medium">Drop a photo or click to upload</span>
                <span className="text-xs">JPG, PNG, WebP up to 10 MB</span>
              </>
            )}
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="hidden"
          onChange={onFile}
        />
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      {value && <p className="mt-2 text-[11px] text-warm-light/70 truncate">{value}</p>}
    </div>
  );
}
