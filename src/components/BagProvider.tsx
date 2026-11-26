"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CartBagItem } from "@/lib/shopifyExport";

interface BagContextValue {
  items: CartBagItem[];
  drawerOpen: boolean;
  drawerTab: "bag" | "shopify";
  openDrawer: (tab?: "bag" | "shopify") => void;
  closeDrawer: () => void;
  setDrawerTab: (tab: "bag" | "shopify") => void;
  addToBag: (item: CartBagItem) => void;
  removeFromBag: (id: string) => void;
  clearBag: () => void;
  totalCount: number;
  bagTotalCents: number;
}

const BagContext = createContext<BagContextValue>({
  items: [],
  drawerOpen: false,
  drawerTab: "bag",
  openDrawer: () => {},
  closeDrawer: () => {},
  setDrawerTab: () => {},
  addToBag: () => {},
  removeFromBag: () => {},
  clearBag: () => {},
  totalCount: 0,
  bagTotalCents: 0,
});

const BAG_STORAGE_KEY = "customify-bag-v1";

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartBagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"bag" | "shopify">("bag");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartBagItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = useCallback((next: CartBagItem[]) => {
    setItems(next);
    try {
      // Strip oversized raw data urls before localStorage fallback
      const compact = next.map((item) => ({
        ...item,
        state: {
          ...item.state,
          artworkRawDataUrl: null,
        },
      }));
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore quota limits
    }
  }, []);

  const addToBag = useCallback(
    (item: CartBagItem) => {
      persist([item, ...items]);
      setDrawerTab("bag");
      setDrawerOpen(true);
    },
    [items, persist]
  );

  const removeFromBag = useCallback(
    (id: string) => {
      persist(items.filter((x) => x.id !== id));
    },
    [items, persist]
  );

  const clearBag = useCallback(() => {
    persist([]);
  }, [persist]);

  const openDrawer = useCallback((tab: "bag" | "shopify" = "bag") => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const totalCount = items.reduce(
    (sum, item) => sum + Math.max(1, item.price.effectiveQuantity),
    0
  );
  const bagTotalCents = items.reduce((sum, item) => sum + item.price.totalCents, 0);

  return (
    <BagContext.Provider
      value={{
        items,
        drawerOpen,
        drawerTab,
        openDrawer,
        closeDrawer,
        setDrawerTab,
        addToBag,
        removeFromBag,
        clearBag,
        totalCount,
        bagTotalCents,
      }}
    >
      {children}
    </BagContext.Provider>
  );
}

export function useBag() {
  return useContext(BagContext);
}
