'use client';

import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, Truck, Store, ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { useBasketDrawer } from './BasketProvider';
import { useBasket } from '@/hooks/useBasket';
import { formatPrice } from '@/lib/utils/formatting';

const CATEGORY_EMOJI: Record<string, string> = {
  kebabs: '🍖', 'combination-kebabs': '🔥', wraps: '🌯', burgers: '🍔',
  pizzas: '🍕', 'peri-peri': '🍗', chicken: '🐔', sides: '🍟',
  'kids-meals': '🧒', desserts: '🍰', drinks: '🥤', 'meal-deals': '💰',
  'sauces-extras': '🧴',
};

export function BasketDrawer() {
  const { isOpen, closeBasket } = useBasketDrawer();
  const {
    items, subtotal, deliveryCharge, discountAmount, discountCode, total,
    itemCount, orderType, setOrderType,
    updateQuantity, removeItem, removeDiscount,
  } = useBasket();

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeBasket}
        aria-hidden={!isOpen}
      />

      {/* Drawer */}
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-warm-paper shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Basket"
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-warm-dark/8 px-5 py-4 bg-white">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tightest flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-brand-500" />
                Your basket
              </h2>
              <p className="text-xs text-warm-light mt-0.5">
                {itemCount > 0 ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'} ready to go` : 'Empty for now'}
              </p>
            </div>
            <button
              onClick={closeBasket}
              className="rounded-full p-2 text-warm-light hover:bg-warm-dark/5 transition-colors"
              aria-label="Close basket"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
              <div className="relative">
                <div className="absolute -inset-6 rounded-full bg-brand-500/10 blur-2xl" />
                <ShoppingBag className="relative h-20 w-20 text-warm-light/30" strokeWidth={1.25} />
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tightest">Empty basket</p>
                <p className="text-sm text-warm-light mt-1">Browse the menu and add some food.</p>
              </div>
              <Link
                href="/menu"
                onClick={closeBasket}
                className="btn-primary mt-2"
              >
                View menu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {/* Order-type toggle */}
              <div className="px-5 pt-4">
                <div className="grid grid-cols-2 gap-2 p-1 bg-warm-cream rounded-2xl">
                  <button
                    onClick={() => setOrderType('collection')}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
                      orderType === 'collection'
                        ? 'bg-white text-warm-dark shadow-soft'
                        : 'text-warm-light hover:text-warm-dark'
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    Collection
                  </button>
                  <button
                    onClick={() => setOrderType('delivery')}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
                      orderType === 'delivery'
                        ? 'bg-white text-warm-dark shadow-soft'
                        : 'text-warm-light hover:text-warm-dark'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    Delivery
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-warm-light/80 text-center">
                  {orderType === 'delivery'
                    ? 'Estimated 30 min · £2 delivery'
                    : orderType === 'collection'
                      ? 'Ready in ~15 min from 135A High Street'
                      : 'Choose how you want it'}
                </p>
              </div>

              {/* Line items */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                {items.map((item) => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const p: any = item.product;
                  const slug = p.category?.slug || '';
                  return (
                    <div
                      key={item.id}
                      className="card p-3 flex gap-3 transition-shadow hover:shadow-lift"
                    >
                      {/* Thumb */}
                      <div className="relative shrink-0 h-20 w-20 rounded-xl overflow-hidden bg-warm-cream">
                        {p.image_url ? (
                          <Image
                            src={p.image_url}
                            alt={p.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-3xl">
                            {CATEGORY_EMOJI[slug] || '🍽️'}
                          </div>
                        )}
                      </div>

                      {/* Detail */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-warm-dark truncate text-[15px] leading-tight">
                          {p.name}
                        </h4>
                        {item.variant && (
                          <p className="text-xs text-warm-light mt-0.5">{item.variant.name}</p>
                        )}
                        {Object.entries(item.selectedOptions).length > 0 && (
                          <p className="text-[11px] text-warm-light/80 mt-0.5 line-clamp-1">
                            {Object.values(item.selectedOptions).flat().join(', ')}
                          </p>
                        )}
                        {item.selectedAddons.length > 0 && (
                          <p className="text-[11px] text-warm-light/80 line-clamp-1">
                            + {item.selectedAddons.map((a) => a.addon.name).join(', ')}
                          </p>
                        )}
                        {item.specialInstructions && (
                          <p className="text-[11px] italic text-warm-light/60 mt-0.5 line-clamp-1">
                            “{item.specialInstructions}”
                          </p>
                        )}
                        <p className="text-sm font-bold text-brand-500 tabular-nums mt-1">
                          {formatPrice(item.totalPrice)}
                        </p>
                      </div>

                      {/* Qty */}
                      <div className="flex flex-col items-end justify-between shrink-0">
                        <button
                          onClick={() => removeItem(item.id)}
                          className="rounded-lg p-1.5 text-warm-light/60 hover:text-red-500 hover:bg-red-50 transition-colors"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex items-center gap-1.5 rounded-full bg-warm-cream px-1 py-1">
                          <button
                            onClick={() => item.quantity > 1 ? updateQuantity(item.id, item.quantity - 1) : removeItem(item.id)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-warm-dark hover:bg-white transition-colors"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-bold tabular-nums w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white hover:bg-brand-600 transition-colors"
                            aria-label="Increase"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer / totals */}
              <div className="border-t border-warm-dark/8 bg-white px-5 py-4 space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-warm-light">Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                {deliveryCharge > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-warm-light">Delivery</span>
                    <span className="tabular-nums">{formatPrice(deliveryCharge)}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span className="flex items-center gap-1.5">
                      Discount ({discountCode})
                      <button onClick={removeDiscount} className="text-[11px] underline opacity-70 hover:opacity-100">remove</button>
                    </span>
                    <span className="tabular-nums">-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-warm-dark/8 flex justify-between items-baseline">
                  <span className="font-semibold">Total</span>
                  <span className="font-display text-2xl font-bold tabular-nums text-brand-500">
                    {formatPrice(total)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeBasket}
                  className="group relative mt-2 inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-brand-500 px-6 py-4 text-base font-bold text-white shadow-glow-brand transition-transform hover:scale-[1.01] active:scale-[0.99]"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12 transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="relative">Checkout · {formatPrice(total)}</span>
                  <ArrowRight className="relative h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <p className="text-[11px] text-warm-light/70 text-center">
                  Secure payment · Apple Pay · Google Pay · Card · Cash
                </p>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
