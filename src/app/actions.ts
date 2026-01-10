'use server';

import { z } from 'zod';
import { getFirestore, addDoc, serverTimestamp, getDoc, doc, collection } from 'firebase/firestore';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import type { CartItemType, OrderType, ChargesType } from '@/lib/types';

// Server-side Firebase initialization
function getDb() {
  if (!getApps().length) {
    let firebaseApp;
    try {
      firebaseApp = initializeApp();
    } catch (e) {
      if (process.env.NODE_ENV === "production") {
        console.warn('Automatic initialization failed. Falling back to firebase config object.', e);
      }
      firebaseApp = initializeApp(firebaseConfig);
    }
    return getFirestore(firebaseApp);
  }
  return getFirestore(getApp());
}

const db = getDb();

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
  itemsTotalPrice: number
): Promise<{ success: boolean; orderId?: string; error?: string }> {
  
  const validation = customerSchema.safeParse(customerData);
  if (!validation.success) {
    return { success: false, error: 'Invalid customer data.' };
  }

  if (!cartItems || cartItems.length === 0) {
    return { success: false, error: 'Cart is empty.' };
  }

  let parcelCharge = 0;
  let deliveryCharge = 0;

  try {
    const chargesRef = doc(db, 'settings', 'charges');
    const chargesSnap = await getDoc(chargesRef);
    if (chargesSnap.exists()) {
      const chargesData = chargesSnap.data() as ChargesType;
      parcelCharge = chargesData.parcelCharge || 0;
      deliveryCharge = chargesData.deliveryCharge || 0;
    }
  } catch (e) {
    console.error('Could not fetch charges, proceeding without them.', e);
  }

  const totalAmount = itemsTotalPrice + parcelCharge + deliveryCharge;

  const order: Omit<OrderType, 'id'> = {
    createdAt: serverTimestamp(),
    status: 'PLACED',
    items: cartItems.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
    customer: validation.data,
    itemsTotalPrice,
    parcelCharge,
    deliveryCharge,
    totalAmount,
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

export async function getCharges(): Promise<ChargesType> {
    try {
        const chargesRef = doc(db, 'settings', 'charges');
        const docSnap = await getDoc(chargesRef);
        if (docSnap.exists()) {
            return docSnap.data() as ChargesType;
        }
    } catch (error) {
        console.error("Error fetching charges: ", error);
    }
    return { parcelCharge: 0, deliveryCharge: 0 };
}