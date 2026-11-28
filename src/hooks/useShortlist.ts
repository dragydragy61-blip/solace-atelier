import { useCallback, useEffect, useState } from 'react';
import { SwatchId } from '../data/products';

export interface ShortlistEntry {
  productId: string;
  swatchId: SwatchId;
  addedAt: number;
}

const STORAGE_KEY = 'solace_atelier_shortlist_v1';

function readStored(): ShortlistEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ShortlistEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.productId === 'string' &&
        typeof item.swatchId === 'string'
    );
  } catch {
    return [];
  }
}

export function useShortlist() {
  const [items, setItems] = useState<ShortlistEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    return readStored();
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota / private mode errors
    }
  }, [items]);

  const isInShortlist = useCallback(
    (productId: string) => items.some((entry) => entry.productId === productId),
    [items]
  );

  const toggleShortlist = useCallback((productId: string, swatchId: SwatchId) => {
    let added = false;
    setItems((prev) => {
      const exists = prev.some((entry) => entry.productId === productId);
      if (exists) {
        added = false;
        return prev.filter((entry) => entry.productId !== productId);
      }
      added = true;
      return [{ productId, swatchId, addedAt: Date.now() }, ...prev];
    });
    return added;
  }, []);

  const updateSwatchInShortlist = useCallback((productId: string, swatchId: SwatchId) => {
    setItems((prev) =>
      prev.map((entry) =>
        entry.productId === productId ? { ...entry, swatchId } : entry
      )
    );
  }, []);

  const removeFromShortlist = useCallback((productId: string) => {
    setItems((prev) => prev.filter((entry) => entry.productId !== productId));
  }, []);

  const clearShortlist = useCallback(() => {
    setItems([]);
  }, []);

  return {
    items,
    isInShortlist,
    toggleShortlist,
    updateSwatchInShortlist,
    removeFromShortlist,
    clearShortlist,
  };
}
