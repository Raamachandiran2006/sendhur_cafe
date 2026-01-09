'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useCart } from '@/context/CartProvider';
import type { MenuItemType } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import QuantitySelector from './QuantitySelector';
import { PlusCircle } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItemType;
}

export default function MenuItemCard({ item }: MenuItemCardProps) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const placeholder = PlaceHolderImages.find((p) => p.id === item.imageId);

  const handleAddToCart = () => {
    addToCart(item, quantity, notes);
    setQuantity(1);
    setNotes('');
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg">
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
        <div className="p-6 pb-2">
          <CardTitle className="font-headline">{item.name}</CardTitle>
          <CardDescription className="text-primary font-bold text-lg">
            ${item.price.toFixed(2)}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-6 pt-0 space-y-4">
        <div className="space-y-2">
          <Label htmlFor={`quantity-${item.id}`}>Quantity</Label>
          <QuantitySelector quantity={quantity} setQuantity={setQuantity} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`notes-${item.id}`}>Optional Notes</Label>
          <Input
            id={`notes-${item.id}`}
            placeholder="e.g. less sugar"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button onClick={handleAddToCart} className="w-full" aria-label={`Add ${item.name} to cart`}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
