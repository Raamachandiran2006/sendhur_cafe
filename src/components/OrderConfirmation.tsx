'use client';
import Image from 'next/image';
import { Button } from './ui/button';
import { CheckCircle2 } from 'lucide-react';

interface OrderConfirmationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function OrderConfirmation({
  open,
  onOpenChange,
}: OrderConfirmationProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background p-4 text-center">
        <div className="flex flex-col items-center">
            <Image
                src="/logo.png"
                alt="Sendhur Juice and Snacks Logo"
                width={128}
                height={128}
                className="mb-6"
            />
            <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
            <h1 className="text-2xl font-bold mb-2">Order Placed!</h1>
            <p className="text-muted-foreground mb-8 max-w-sm">
                Thank you for your order. We will call you in a minute to confirm the details.
            </p>
            <Button onClick={() => onOpenChange(false)} size="lg">Continue Shopping</Button>
        </div>
    </div>
  );
}
