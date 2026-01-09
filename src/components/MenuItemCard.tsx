'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from './ui/button';
import { useCart } from '@/context/CartProvider';
import type { MenuItemType } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import QuantitySelector from './QuantitySelector';
import { PlusCircle } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItemType;
}

export default function MenuItemCard({ item }: MenuItemCardProps) {
  const { addToCart, updateItemQuantity, cartItems } = useCart();

  const placeholder = PlaceHolderImages.find((p) => p.id === item.imageId);
  const cartItem = cartItems.find((cartItem) => cartItem.id === item.id);

  const handleAddToCart = () => {
    addToCart(item, 1);
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-all duration-300 hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-[3/2] w-full">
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
        <div className="p-4 pb-2 md:p-6 md:pb-2">
          <CardTitle className="font-headline text-base md:text-xl">{item.name}</CardTitle>
          <CardDescription className="text-primary font-bold text-md md:text-lg">
            ₹{item.price.toFixed(2)}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4 pt-0 md:p-6 md:pt-0" />
      <CardFooter className="p-4 pt-0 md:p-6 md:pt-0">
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
            <PlusCircle className="mr-2 h-4 w-4" /> Add to Cart
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
