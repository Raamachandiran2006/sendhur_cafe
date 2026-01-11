'use client';

import React, { createContext, useContext, useState, useMemo } from 'react';
import type { CartItemType, MenuItemType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface DeliveryHours {
  start: string;
  end: string;
}

interface CartContextType {
  cartItems: CartItemType[];
  addToCart: (item: MenuItemType, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  updateItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isConfirmationVisible: boolean;
  showConfirmation: () => void;
  hideConfirmation: () => void;
  isShopOpen: boolean;
  setIsShopOpen: (isOpen: boolean) => void;
  deliveryHours: DeliveryHours | null;
  setDeliveryHours: (hours: DeliveryHours | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(true);
  const [deliveryHours, setDeliveryHours] = useState<DeliveryHours | null>(null);
  const { toast } = useToast();

  const showConfirmation = () => setIsConfirmationVisible(true);
  const hideConfirmation = () => setIsConfirmationVisible(false);

  const addToCart = (
    item: MenuItemType,
    quantity: number
  ) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id);
      if (existingItem) {
        return prevItems.map((i) =>
          i.id === item.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prevItems, { ...item, quantity }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
    } else {
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const totalPrice = useMemo(
    () =>
      cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateItemQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isConfirmationVisible,
        showConfirmation,
        hideConfirmation,
        isShopOpen,
        setIsShopOpen,
        deliveryHours,
        setDeliveryHours,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
