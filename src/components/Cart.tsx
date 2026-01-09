'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { useCart } from '@/context/CartProvider';
import { Separator } from './ui/separator';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import QuantitySelector from './QuantitySelector';
import CheckoutDialog from './CheckoutDialog';
import { ShoppingCart, Trash2 } from 'lucide-react';

export default function Cart() {
  const { cartItems, removeFromCart, updateItemQuantity, totalItems, totalPrice } = useCart();
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);

  return (
    <>
      <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="relative">
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {totalItems}
              </span>
            )}
            <span className="sr-only">Open cart</span>
          </Button>
        </SheetTrigger>
        <SheetContent className="flex flex-col">
          <SheetHeader>
            <SheetTitle>Your Cart</SheetTitle>
            <SheetDescription>
              Review your items and proceed to checkout.
            </SheetDescription>
          </SheetHeader>
          <Separator className="my-4" />
          {cartItems.length > 0 ? (
            <>
              <ScrollArea className="flex-grow pr-4">
                <div className="space-y-6">
                  {cartItems.map((item) => {
                    const placeholder = PlaceHolderImages.find(
                      (p) => p.id === item.imageId
                    );
                    return (
                      <div key={item.id} className="flex gap-4">
                        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md">
                          {placeholder && (
                            <Image
                              src={placeholder.imageUrl}
                              alt={item.name}
                              fill
                              className="object-cover"
                              data-ai-hint={placeholder.imageHint}
                            />
                          )}
                        </div>
                        <div className="flex-grow">
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            ${item.price.toFixed(2)}
                          </p>
                          <div className="mt-2">
                             <QuantitySelector
                                quantity={item.quantity}
                                setQuantity={(q) => updateItemQuantity(item.id, q)}
                             />
                          </div>
                           {item.notes && (
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              Notes: {item.notes}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
              <Separator className="my-4" />
              <SheetFooter className="sm:flex-col sm:space-x-0">
                 <div className="flex justify-between font-bold text-lg mb-4">
                    <span>Total:</span>
                    <span>${totalPrice.toFixed(2)}</span>
                </div>
                <Button
                  className="w-full"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                >
                  Proceed to Checkout
                </Button>
              </SheetFooter>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold">Your cart is empty</h3>
              <p className="text-muted-foreground">Add some fresh juice to get started!</p>
            </div>
          )}
        </SheetContent>
      </Sheet>
      <CheckoutDialog open={isCheckoutOpen} onOpenChange={setCheckoutOpen} />
    </>
  );
}
