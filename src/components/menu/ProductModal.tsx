'use client';

import Image from 'next/image';
import { X, Plus, Minus, ShoppingBag, AlertTriangle } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import type { Product, ProductVariant, ProductOptionChoice } from '@/types';
import { useBasket } from '@/hooks/useBasket';
import { useBasketDrawer } from '@/components/basket/BasketProvider';
import { formatPrice } from '@/lib/utils/formatting';

interface ProductModalProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  product: Product & { variants?: ProductVariant[]; options?: any[]; addons?: any[] };
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const addItem = useBasket((s) => s.addItem);
  const { openBasket } = useBasketDrawer();

  const variants = (product.variants || []) as ProductVariant[];
  const options = (product.options || []) as Array<{
    id: string;
    name: string;
    option_type: 'single' | 'multiple';
    is_required: boolean;
    choices: ProductOptionChoice[];
  }>;
  const addons = (product.addons || []) as Array<{
    id: string;
    name: string;
    price: number;
  }>;

  const [variant, setVariant] = useState<ProductVariant | null>(
    variants.find((v) => v.is_default) || variants[0] || null
  );
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({});
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>({});
  const [instructions, setInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Lock body scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // ESC closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const totalPrice = useMemo(() => {
    let p = product.base_price + (variant?.price_adjustment ?? 0);
    Object.entries(selectedOptions).forEach(([oid, cids]) => {
      const opt = options.find((o) => o.id === oid);
      if (opt) cids.forEach((cid) => {
        const choice = opt.choices.find((c) => c.id === cid);
        if (choice) p += choice.price_adjustment;
      });
    });
    Object.entries(selectedAddons).forEach(([aid, q]) => {
      const a = addons.find((x) => x.id === aid);
      if (a) p += a.price * q;
    });
    return p * quantity;
  }, [product.base_price, variant, selectedOptions, selectedAddons, quantity, options, addons]);

  const toggleChoice = (optionId: string, choiceId: string, type: 'single' | 'multiple') => {
    setSelectedOptions((prev) => {
      const cur = prev[optionId] || [];
      if (type === 'single') return { ...prev, [optionId]: [choiceId] };
      if (cur.includes(choiceId)) return { ...prev, [optionId]: cur.filter((c) => c !== choiceId) };
      return { ...prev, [optionId]: [...cur, choiceId] };
    });
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) => {
      if (prev[id]) {
        const n = { ...prev }; delete n[id]; return n;
      }
      return { ...prev, [id]: 1 };
    });
  };

  const canAdd = options
    .filter((o) => o.is_required)
    .every((o) => (selectedOptions[o.id] || []).length > 0);

  const handleAdd = () => {
    const optMap: Record<string, string[]> = {};
    Object.entries(selectedOptions).forEach(([oid, cids]) => {
      if (cids.length > 0) optMap[oid] = cids;
    });
    const addonItems = Object.entries(selectedAddons).map(([aid, q]) => {
      const a = addons.find((x) => x.id === aid)!;
      return { addon: { ...a, product_id: product.id, is_active: true }, quantity: q };
    });
    addItem(product, variant, quantity, optMap, addonItems, instructions);
    onClose();
    openBasket();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-black/65 backdrop-blur-md" onClick={onClose} />

      <div className="relative w-full sm:max-w-xl max-h-[92vh] bg-warm-paper rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-fade-in-up">
        {/* Image header */}
        <div className="relative h-56 sm:h-64 shrink-0 bg-warm-cream">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} fill priority sizes="100vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-7xl">🍽️</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-warm-paper via-warm-paper/0 to-warm-paper/0" />

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-warm-dark shadow-lift backdrop-blur hover:bg-white transition"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Title overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tightest text-warm-dark drop-shadow-sm">
              {product.name}
            </h2>
            {product.description && (
              <p className="mt-1 text-sm text-warm-medium max-w-md leading-snug">
                {product.description}
              </p>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-7">

          {variants.length > 0 && (
            <Section label="Size">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVariant(v)}
                    className={`rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-all ${
                      variant?.id === v.id
                        ? 'border-brand-500 bg-brand-50 text-brand-600 shadow-soft'
                        : 'border-warm-dark/10 bg-white hover:border-warm-dark/20'
                    }`}
                  >
                    <span className="block font-display tracking-tightest text-base">{v.name}</span>
                    {v.price_adjustment > 0 ? (
                      <span className="block text-[11px] text-warm-light tabular-nums">+{formatPrice(v.price_adjustment)}</span>
                    ) : v.price_adjustment < 0 ? (
                      <span className="block text-[11px] text-emerald-600 tabular-nums">-{formatPrice(Math.abs(v.price_adjustment))}</span>
                    ) : (
                      <span className="block text-[11px] text-warm-light/70">Standard</span>
                    )}
                  </button>
                ))}
              </div>
            </Section>
          )}

          {options.map((option) => (
            <Section
              key={option.id}
              label={option.name}
              required={option.is_required}
              hint={option.option_type === 'multiple' ? 'pick any' : undefined}
            >
              <div className="grid grid-cols-2 gap-2">
                {option.choices.map((choice) => {
                  const isSelected = (selectedOptions[option.id] || []).includes(choice.id);
                  return (
                    <button
                      key={choice.id}
                      onClick={() => toggleChoice(option.id, choice.id, option.option_type)}
                      className={`rounded-2xl border-2 px-3.5 py-2.5 text-sm font-medium transition-all text-left ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50 text-brand-600 shadow-soft'
                          : 'border-warm-dark/10 bg-white hover:border-warm-dark/20'
                      }`}
                    >
                      <span className="block font-semibold">{choice.name}</span>
                      {choice.price_adjustment > 0 && (
                        <span className="block text-[11px] text-warm-light tabular-nums">+{formatPrice(choice.price_adjustment)}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </Section>
          ))}

          {addons.length > 0 && (
            <Section label="Extras" hint="optional">
              <div className="space-y-2">
                {addons.map((addon) => {
                  const qty = selectedAddons[addon.id] || 0;
                  const on = qty > 0;
                  return (
                    <button
                      key={addon.id}
                      onClick={() => toggleAddon(addon.id)}
                      className={`w-full flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-sm transition-all ${
                        on
                          ? 'border-brand-500 bg-brand-50 text-brand-600 shadow-soft'
                          : 'border-warm-dark/10 bg-white hover:border-warm-dark/20'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                          on ? 'border-brand-500 bg-brand-500 text-white' : 'border-warm-dark/15'
                        }`}>
                          {on && <Plus className="h-3 w-3 rotate-45" />}
                        </span>
                        {addon.name}
                      </span>
                      <span className="text-warm-light tabular-nums font-medium">+{formatPrice(addon.price)}</span>
                    </button>
                  );
                })}
              </div>
            </Section>
          )}

          <Section label="Special instructions" hint="optional">
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. extra crispy, no onions, all the chilli sauce…"
              className="input-field resize-none h-20 text-sm"
              maxLength={200}
            />
          </Section>

          {product.allergens && product.allergens.length > 0 && (
            <div className="rounded-2xl bg-saffron-50 border border-saffron-200 px-4 py-3 text-sm text-saffron-900 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-saffron-600" />
              <span>
                <strong className="font-semibold">Allergens:</strong>{' '}
                {product.allergens.join(' · ')}
              </span>
            </div>
          )}
        </div>

        {/* Sticky footer CTA */}
        <div className="border-t border-warm-dark/8 bg-white px-5 sm:px-6 py-4 flex items-center gap-3 shadow-[0_-12px_24px_-12px_rgba(0,0,0,0.08)]">
          <div className="flex items-center gap-1 rounded-full border-2 border-warm-dark/10 bg-warm-cream p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-warm-dark hover:bg-white transition-colors"
              aria-label="Decrease"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-7 text-center font-bold tabular-nums">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-white hover:bg-brand-600 transition-colors"
              aria-label="Increase"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={handleAdd}
            disabled={!canAdd}
            className="group relative flex-1 inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-brand-500 px-6 py-3.5 text-base font-bold text-white shadow-glow-brand transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12 transition-transform duration-700 group-hover:translate-x-full" />
            <ShoppingBag className="relative h-4 w-4" />
            <span className="relative">Add to basket · {formatPrice(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({
  label, required, hint, children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-display text-sm font-bold tracking-[0.12em] uppercase text-warm-dark">
          {label}
          {required && <span className="text-brand-500 ml-1">*</span>}
        </h3>
        {hint && <span className="text-[11px] text-warm-light/70 lowercase">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
