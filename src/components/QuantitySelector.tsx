'use client';

import { Button } from './ui/button';
import { Input } from './ui/input';
import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  setQuantity: (quantity: number) => void;
}

export default function QuantitySelector({
  quantity,
  setQuantity,
}: QuantitySelectorProps) {
  const handleDecrement = () => {
    setQuantity(quantity - 1);
  };

  const handleIncrement = () => {
    setQuantity(quantity + 1);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    } else if (e.target.value === '') {
      // Allows user to clear input before typing a new number
    }
  };

  return (
    <div className="flex items-center">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 md:h-9 md:w-9"
        onClick={handleDecrement}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Input
        type="number"
        step="1"
        className="w-12 text-center mx-1 h-8 md:h-9"
        value={quantity}
        onChange={handleChange}
        onBlur={(e) => {
            if (e.target.value === '' || parseInt(e.target.value, 10) < 1) {
                setQuantity(1);
            }
        }}
        min="1"
        aria-live="polite"
      />
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 md:h-9 md:w-9"
        onClick={handleIncrement}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
