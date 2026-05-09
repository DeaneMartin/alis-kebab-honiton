'use client';

import { createContext, useContext, useState, useCallback } from 'react';

interface BasketContextValue {
  isOpen: boolean;
  openBasket: () => void;
  closeBasket: () => void;
  toggleBasket: () => void;
}

const BasketContext = createContext<BasketContextValue>({
  isOpen: false,
  openBasket: () => {},
  closeBasket: () => {},
  toggleBasket: () => {},
});

export function BasketProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const openBasket = useCallback(() => setIsOpen(true), []);
  const closeBasket = useCallback(() => setIsOpen(false), []);
  const toggleBasket = useCallback(() => setIsOpen((v) => !v), []);

  return (
    <BasketContext.Provider value={{ isOpen, openBasket, closeBasket, toggleBasket }}>
      {children}
    </BasketContext.Provider>
  );
}

export function useBasketDrawer() {
  return useContext(BasketContext);
}
