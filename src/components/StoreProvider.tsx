'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CartItem, Product, SessionUser, StoreSettings } from '@/types';
import { getEffectivePrice } from '@/lib/format';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'emerald' | 'gold' | 'error';
}

interface StoreContextValue {
  settings: StoreSettings;
  setSettings: (s: StoreSettings) => void;
  isFirebaseActive: boolean;
  user: SessionUser | null;
  setUser: (u: SessionUser | null) => void;
  refreshUser: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalInr: number;
  cartShippingInr: number;
  cartTotalInr: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string, name?: string) => void;
  isWishlisted: (productId: string) => boolean;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  showToast: (text: string, tone?: 'emerald' | 'gold' | 'error') => void;
  toasts: ToastMessage[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'natpavi_cart_v1';
const WISHLIST_STORAGE_KEY = 'natpavi_wishlist_v1';

export function StoreProvider({
  children,
  initialSettings,
  initialUser,
  isFirebaseActive = false,
}: {
  children: React.ReactNode;
  initialSettings: StoreSettings;
  initialUser: SessionUser | null;
  isFirebaseActive?: boolean;
}) {
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWish) setWishlistIds(JSON.parse(savedWish));
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds, hydrated]);

  const showToast = useCallback(
    (text: string, tone: 'emerald' | 'gold' | 'error' = 'emerald') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { user: SessionUser | null };
        setUser(data.user);
      }
    } catch {
      // silent
    }
  }, []);

  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity = 1) => {
      if (product.stockQuantity <= 0) {
        showToast('This piece is currently out of stock.', 'error');
        return;
      }
      const effectivePrice = getEffectivePrice(product.priceInr, product.discountPriceInr);
      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (i) => i.productId === product.id && i.size === size && i.color === color
        );
        if (existingIdx !== -1) {
          const next = [...prev];
          const newQty = Math.min(product.stockQuantity, next[existingIdx].quantity + quantity);
          next[existingIdx] = { ...next[existingIdx], quantity: newQty };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            imageUrl: product.images[0] || '/images/editorial/cat-sarees.jpg',
            unitPriceInr: effectivePrice,
            originalPriceInr: product.priceInr,
            size,
            color,
            quantity: Math.min(product.stockQuantity, quantity),
            sku: product.sku,
            maxStock: product.stockQuantity,
          },
        ];
      });
      showToast(`Added "${product.name}" to your bag`, 'gold');
      setIsCartOpen(true);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      setCart((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (i) => !(i.productId === productId && i.size === size && i.color === color)
          );
        }
        return prev.map((i) =>
          i.productId === productId && i.size === size && i.color === color
            ? { ...i, quantity: Math.min(i.maxStock || 25, quantity) }
            : i
        );
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.size === size && i.color === color))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string, name?: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast(name ? `Removed ${name} from wishlist` : 'Removed from wishlist', 'emerald');
          return prev.filter((id) => id !== productId);
        }
        showToast(name ? `Saved ${name} to wishlist` : 'Saved to wishlist', 'gold');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotalInr = cart.reduce((sum, i) => sum + i.unitPriceInr * i.quantity, 0);
  const cartShippingInr =
    cart.length === 0
      ? 0
      : cartSubtotalInr >= settings.freeShippingThresholdInr
      ? 0
      : settings.flatShippingFeeInr;
  const cartTotalInr = cartSubtotalInr + cartShippingInr;

  return (
    <StoreContext.Provider
      value={{
        settings,
        setSettings,
        isFirebaseActive,
        user,
        setUser,
        refreshUser,
        cart,
        cartCount,
        cartSubtotalInr,
        cartShippingInr,
        cartTotalInr,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        quickViewProduct,
        setQuickViewProduct,
        showToast,
        toasts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
