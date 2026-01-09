'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { CartItemType, OrderType } from '@/lib/types';

const customerSchema = z.object({
  name: z.string(),
  phone: z.string(),
  address: z.string(),
  landmark: z.string().optional(),
});

type CustomerDetails = z.infer<typeof customerSchema>;

export async function placeOrder(
  customerData: CustomerDetails,
  cartItems: CartItemType[],
  totalAmount: number
): Promise<{ success: boolean; orderId?: string; error?: string }> {
  
  const validation = customerSchema.safeParse(customerData);
  if (!validation.success) {
    return { success: false, error: 'Invalid customer data.' };
  }

  if (!cartItems || cartItems.length === 0) {
    return { success: false, error: 'Cart is empty.' };
  }

  const order: OrderType = {
    createdAt: serverTimestamp(),
    status: 'PLACED',
    items: cartItems.map(({ id, name, quantity, notes }) => ({ id, name, quantity, notes })),
    customer: validation.data,
    totalAmount: totalAmount,
  };

  try {
    const docRef = await addDoc(collection(db, 'orders'), order);
    return { success: true, orderId: docRef.id };
  } catch (e) {
    console.error('Error adding document: ', e);
    if (e instanceof Error) {
        return { success: false, error: `Could not place order: ${e.message}` };
    }
    return { success: false, error: 'An unknown error occurred while placing the order.' };
  }
}
