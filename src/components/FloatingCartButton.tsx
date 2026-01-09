'use client';

import { useCart } from '@/context/CartProvider';
import Cart from './Cart';
import { ShoppingBag } from 'lucide-react';

export default function FloatingCartButton() {
  const { totalItems, totalPrice } = useCart();

  if (totalItems === 0) {
    return null;
  }

  const trigger = (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-50">
        <button className="w-full flex items-center justify-between bg-primary text-primary-foreground p-4 rounded-lg shadow-lg">
            <div className="flex items-center">
                <ShoppingBag className="h-6 w-6 mr-3" />
                <span className="font-bold">{totalItems} {totalItems > 1 ? 'Items' : 'Item'}</span>
            </div>
            <div className="flex items-center">
                <span className="font-bold mr-4">₹{totalPrice.toFixed(2)}</span>
                <span className="font-semibold">View Cart</span>
            </div>
        </button>
    </div>
  );

  return <Cart triggerComponent={trigger} />;
}
