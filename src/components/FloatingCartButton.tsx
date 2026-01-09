'use client';

import { useCart } from '@/context/CartProvider';
import Cart from './Cart';
import { ShoppingBag } from 'lucide-react';

export default function BottomCartBar() {
  const { totalItems, totalPrice } = useCart();

  if (totalItems === 0) {
    return null;
  }

  const trigger = (
    <div className="w-full">
        <button className="w-full flex items-center justify-between bg-primary text-primary-foreground p-4 rounded-none shadow-lg">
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
