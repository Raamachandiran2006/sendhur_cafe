'use client';

import Image from 'next/image';
import {
  Card,
  CardHeader,
  CardDescription,
  CardFooter,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { Button } from './ui/button';
import { useCart } from '@/context/CartProvider';
import type { MenuItemType } from '@/lib/types';
import QuantitySelector from './QuantitySelector';
import { PlusCircle, ImageOff } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItemType;
}

export default function MenuItemCard({ item }: MenuItemCardProps) {
  const { addToCart, updateItemQuantity, cartItems } = useCart();

  const cartItem = cartItems.find((cartItem) => cartItem.id === item.id);

  const handleAddToCart = () => {
    addToCart(item, 1);
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-all duration-300 hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-square w-full bg-secondary">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ImageOff className="h-10 w-10 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="p-2 pb-1 md:p-4 md:pb-2">
          <CardTitle className="font-headline text-sm md:text-base">{item.name}</CardTitle>
          <CardDescription className="text-primary font-bold text-sm md:text-base">
            Rs.{item.price.toFixed(2)}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-2 pt-0 md:p-4 md:pt-0" />
      <CardFooter className="p-2 pt-0 md:p-4 md:pt-0">
        {cartItem ? (
          <div className="w-full">
             <div className="flex justify-center">
                <QuantitySelector
                quantity={cartItem.quantity}
                setQuantity={(q) => updateItemQuantity(item.id, q)}
                />
            </div>
          </div>
        ) : (
          <Button
            onClick={handleAddToCart}
            className="w-full"
            aria-label={`Add ${item.name} to cart`}
            size="sm"
          >
            <PlusCircle className="mr-2 h-4 w-4" /> Add
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
