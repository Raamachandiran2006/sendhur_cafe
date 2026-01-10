'use client';

import { useState, useEffect } from 'react';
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
import QuantitySelector from './QuantitySelector';
import CheckoutDialog from './CheckoutDialog';
import { ShoppingCart, Trash2, ImageOff } from 'lucide-react';

interface CartProps {
  useButtonTrigger?: boolean;
  buttonText?: string;
  triggerComponent?: React.ReactNode;
}

export default function Cart({ useButtonTrigger = false, buttonText = "Open Cart", triggerComponent }: CartProps) {
  const { cartItems, removeFromCart, updateItemQuantity, totalItems, totalPrice } = useCart();
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }
  
  const trigger = useButtonTrigger ? (
    <Button variant="outline" className="w-full">
      <ShoppingCart className="mr-2 h-4 w-4" /> {buttonText}
    </Button>
  ) : triggerComponent ? (
    triggerComponent
  ) : (
    <Button variant="outline" size="icon" className="relative">
      <ShoppingCart className="h-5 w-5" />
      {totalItems > 0 && (
        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {totalItems}
        </span>
      )}
      <span className="sr-only">Open cart</span>
    </Button>
  );

  return (
    <>
      <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
        <SheetTrigger asChild>
          {trigger}
        </SheetTrigger>
        <SheetContent className="flex flex-col w-full sm:max-w-lg">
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
                    return (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-secondary">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ImageOff className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            Rs.{item.price.toFixed(2)}
                          </p>
                          <div className="mt-2">
                             <QuantitySelector
                                quantity={item.quantity}
                                setQuantity={(q) => updateItemQuantity(item.id, q)}
                             />
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                            <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name} from cart`}
                            >
                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
              <Separator className="my-4" />
              <SheetFooter className="sm:flex-col sm:space-x-0">
                 <div className="flex justify-between font-bold text-lg mb-4">
                    <span>Total:</span>
                    <span>Rs.{totalPrice.toFixed(2)}</span>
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
