'use client';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
  } from "@/components/ui/alert-dialog"
import { CheckCircle2 } from "lucide-react";
  
interface OrderConfirmationProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}
  
export default function OrderConfirmation({ open, onOpenChange }: OrderConfirmationProps) {
    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader className="items-center text-center">
            <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
            <AlertDialogTitle className="text-2xl">Order Placed Successfully!</AlertDialogTitle>
            <AlertDialogDescription>
              Thank you for your order. Your fresh juice will be delivered soon. You can now close this window.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => onOpenChange(false)}>Continue Shopping</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
}
