'use client';

import Image from 'next/image';
import { Plus, Flame, Leaf, Star } from 'lucide-react';
import { useState } from 'react';
import { useBasket } from '@/hooks/useBasket';
import { useBasketDrawer } from '@/components/basket/BasketProvider';
import { formatPrice } from '@/lib/utils/formatting';
import type { Product } from '@/types';
import { ProductModal } from './ProductModal';

const CATEGORY_EMOJI: Record<string, string> = {
  kebabs: '🍖', 'combination-kebabs': '🔥', wraps: '🌯', burgers: '🍔',
  pizzas: '🍕', 'peri-peri': '🍗', chicken: '🐔', sides: '🍟',
  'kids-meals': '🧒', desserts: '🍰', drinks: '🥤', 'meal-deals': '💰',
  'sauces-extras': '🧴',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ProductWithExtras = Product & { variants?: any[]; options?: any[]; addons?: any[]; category?: any };

export function ProductCard({ product }: { product: ProductWithExtras }) {
  const addItem = useBasket((s) => s.addItem);
  const { openBasket } = useBasketDrawer();
  const [showModal, setShowModal] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const hasVariants = (product.variants?.length || 0) > 0;
  const hasOptions  = (product.options?.length || 0) > 0;
  const hasAddons   = (product.addons?.length || 0) > 0;
  const needsModal  = hasVariants || hasOptions || hasAddons;

  const categorySlug = product.category?.slug || '';
  const fromPrice = Number(product.base_price);
  const minVariantAdjust = hasVariants
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? Math.min(...product.variants!.map((v: any) => Number(v.price_adjustment) || 0))
    : 0;
  const startPrice = fromPrice + minVariantAdjust;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (needsModal) {
      setShowModal(true);
      return;
    }
    addItem(product, null, 1, {}, [], '');
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
    openBasket();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="card-hover group flex flex-col text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 rounded-2xl"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-warm-cream">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl">
              {CATEGORY_EMOJI[categorySlug] || '🍽️'}
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[calc(100%-4rem)]">
            {product.is_popular && (
              <span className="badge-popular px-2.5 py-1 text-[10px] uppercase tracking-wider">
                <Star className="h-3 w-3 fill-current" /> Top
              </span>
            )}
            {product.is_vegetarian && (
              <span className="badge-veggie px-2.5 py-1 text-[10px] uppercase tracking-wider">
                <Leaf className="h-3 w-3" /> Veggie
              </span>
            )}
            {product.is_spicy && (
              <span className="badge-spicy px-2.5 py-1 text-[10px] uppercase tracking-wider">
                <Flame className="h-3 w-3" /> Spicy
              </span>
            )}
          </div>

          <span
            onClick={handleQuickAdd}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleQuickAdd(e as unknown as React.MouseEvent); }}
            className={`absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-warm-dark shadow-lift ring-1 ring-warm-dark/5 cursor-pointer transition-all duration-200 hover:bg-brand-500 hover:text-white hover:scale-110 active:scale-95 ${
              justAdded ? 'bg-emerald-500 text-white animate-tick' : ''
            }`}
            aria-label={`Add ${product.name} to basket`}
          >
            <Plus className={`h-5 w-5 transition-transform ${justAdded ? 'rotate-45' : ''}`} />
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-display font-bold text-lg leading-tight tracking-tightest text-warm-dark line-clamp-1 group-hover:text-brand-500 transition-colors">
            {product.name}
          </h3>

          {product.description && (
            <p className="mt-1 text-sm text-warm-light line-clamp-2 leading-snug">
              {product.description}
            </p>
          )}

          <div className="mt-auto pt-3 flex items-baseline justify-between">
            <div>
              {hasVariants && (
                <span className="text-[11px] uppercase tracking-wider text-warm-light/70 block leading-none">
                  From
                </span>
              )}
              <p className="font-display text-xl font-bold text-brand-500 tabular-nums leading-none">
                {formatPrice(startPrice)}
              </p>
            </div>

            {needsModal && (
              <span className="text-xs font-medium text-warm-light group-hover:text-brand-500 transition-colors">
                Customise →
              </span>
            )}
          </div>
        </div>
      </button>

      {showModal && (
        <ProductModal product={product} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}
