'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { BasketItem, Basket, Product, ProductVariant, ProductAddon, OrderType } from '@/types';

interface BasketState extends Basket {
  orderType: OrderType | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  allergyNotes: string;
  specialInstructions: string;
  marketingConsent: boolean;

  setOrderType: (type: OrderType) => void;
  setCustomerName: (name: string) => void;
  setCustomerEmail: (email: string) => void;
  setCustomerPhone: (phone: string) => void;
  setAllergyNotes: (notes: string) => void;
  setSpecialInstructions: (instructions: string) => void;
  setMarketingConsent: (consent: boolean) => void;

  addItem: (
    product: Product,
    variant: ProductVariant | null,
    quantity: number,
    options: Record<string, string[]>,
    addons: Array<{ addon: ProductAddon; quantity: number }>,
    specialInstructions: string
  ) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearBasket: () => void;
  applyDiscount: (code: string, amount: number) => void;
  removeDiscount: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
  getTotal: () => number;
}

const DELIVERY_CHARGE = 2.00;

export const useBasket = create<BasketState>()(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,
      subtotal: 0,
      deliveryCharge: 0,
      discountAmount: 0,
      discountCode: null,
      total: 0,
      orderType: null,
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      allergyNotes: '',
      specialInstructions: '',
      marketingConsent: false,

      setOrderType: (type) => set({ orderType: type }),

      setCustomerName: (name) => set({ customerName: name }),
      setCustomerEmail: (email) => set({ customerEmail: email }),
      setCustomerPhone: (phone) => set({ customerPhone: phone }),
      setAllergyNotes: (notes) => set({ allergyNotes: notes }),
      setSpecialInstructions: (instructions) => set({ specialInstructions: instructions }),
      setMarketingConsent: (consent) => set({ marketingConsent: consent }),

      addItem: (product, variant, quantity, options, addons, instructions) => {
        const basePrice = product.base_price + (variant?.price_adjustment ?? 0);
        const optionsPrice = Object.values(options)
          .flat()
          .reduce((sum, choiceId) => {
            // Find choice in product options
            for (const opt of product.options || []) {
              const choice = opt.choices?.find((c: { id: string }) => c.id === choiceId);
              if (choice) return sum + (choice.price_adjustment || 0);
            }
            return sum;
          }, 0);

        const addonsPrice = addons.reduce(
          (sum, a) => sum + a.addon.price * a.quantity,
          0
        );

        const unitPrice = basePrice + optionsPrice + addonsPrice;
        const totalPrice = unitPrice * quantity;

        const item: BasketItem = {
          id: uuidv4(),
          product,
          variant,
          quantity,
          selectedOptions: options,
          selectedAddons: addons,
          specialInstructions: instructions,
          unitPrice,
          totalPrice,
        };

        const state = get();
        const newItems = [...state.items, item];
        const newItemCount = newItems.reduce((sum, i) => sum + i.quantity, 0);
        const newSubtotal = newItems.reduce((sum, i) => sum + i.totalPrice, 0);
        const newDeliveryCharge = state.orderType === 'delivery' ? DELIVERY_CHARGE : 0;
        const newTotal = newSubtotal + newDeliveryCharge - state.discountAmount;

        set({
          items: newItems,
          itemCount: newItemCount,
          subtotal: Math.round(newSubtotal * 100) / 100,
          deliveryCharge: newDeliveryCharge,
          total: Math.round(Math.max(0, newTotal) * 100) / 100,
        });
      },

      updateQuantity: (itemId, quantity) => {
        const state = get();
        const newItems = state.items.map((item) =>
          item.id === itemId
            ? { ...item, quantity, totalPrice: item.unitPrice * quantity }
            : item
        );
        const newItemCount = newItems.reduce((sum, i) => sum + i.quantity, 0);
        const newSubtotal = newItems.reduce((sum, i) => sum + i.totalPrice, 0);
        const newDeliveryCharge = state.orderType === 'delivery' ? DELIVERY_CHARGE : 0;
        const newTotal = newSubtotal + newDeliveryCharge - state.discountAmount;

        set({
          items: quantity > 0 ? newItems : newItems.filter((i) => i.id !== itemId),
          itemCount: newItemCount,
          subtotal: Math.round(newSubtotal * 100) / 100,
          deliveryCharge: newDeliveryCharge,
          total: Math.round(Math.max(0, newTotal) * 100) / 100,
        });
      },

      removeItem: (itemId) => {
        const state = get();
        const newItems = state.items.filter((item) => item.id !== itemId);
        const newItemCount = newItems.reduce((sum, i) => sum + i.quantity, 0);
        const newSubtotal = newItems.reduce((sum, i) => sum + i.totalPrice, 0);
        const newDeliveryCharge = state.orderType === 'delivery' ? DELIVERY_CHARGE : 0;
        const newTotal = newSubtotal + newDeliveryCharge - state.discountAmount;

        set({
          items: newItems,
          itemCount: newItemCount,
          subtotal: Math.round(newSubtotal * 100) / 100,
          deliveryCharge: newDeliveryCharge,
          total: Math.round(Math.max(0, newTotal) * 100) / 100,
        });
      },

      clearBasket: () =>
        set({
          items: [],
          itemCount: 0,
          subtotal: 0,
          deliveryCharge: 0,
          discountAmount: 0,
          discountCode: null,
          total: 0,
          orderType: null,
          allergyNotes: '',
          specialInstructions: '',
          marketingConsent: false,
        }),

      applyDiscount: (code, amount) => {
        const state = get();
        const newTotal = state.subtotal + state.deliveryCharge - amount;
        set({
          discountAmount: amount,
          discountCode: code,
          total: Math.round(Math.max(0, newTotal) * 100) / 100,
        });
      },

      removeDiscount: () => {
        const state = get();
        set({
          discountAmount: 0,
          discountCode: null,
          total: Math.round((state.subtotal + state.deliveryCharge) * 100) / 100,
        });
      },

      getItemCount: () => get().itemCount,
      getSubtotal: () => get().subtotal,
      getTotal: () => get().total,
    }),
    {
      name: 'alis-kebab-basket',
      partialize: (state) => ({
        items: state.items,
        itemCount: state.itemCount,
        subtotal: state.subtotal,
        deliveryCharge: state.deliveryCharge,
        discountAmount: state.discountAmount,
        discountCode: state.discountCode,
        total: state.total,
        orderType: state.orderType,
        customerName: state.customerName,
        customerEmail: state.customerEmail,
        customerPhone: state.customerPhone,
        allergyNotes: state.allergyNotes,
        specialInstructions: state.specialInstructions,
        marketingConsent: state.marketingConsent,
      }),
    }
  )
);
