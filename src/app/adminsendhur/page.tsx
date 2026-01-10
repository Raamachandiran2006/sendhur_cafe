'use client';

import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  FirestoreError,
} from 'firebase/firestore';
import type { OrderType } from '@/lib/types';
import { useFirestore } from '@/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function AdminSendhurPage() {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const db = useFirestore();

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const ordersData: OrderType[] = [];
        querySnapshot.forEach((doc) => {
          ordersData.push({ id: doc.id, ...(doc.data() as Omit<OrderType, 'id'>) });
        });
        setOrders(ordersData);
        setLoading(false);
      },
      (error: FirestoreError) => {
        console.error('Error fetching orders: ', error);
        const contextualError = new FirestorePermissionError({
            operation: 'list',
            path: 'orders',
        });
        errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch orders.',
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast, db]);

  const handleStatusChange = async (
    orderId: string,
    newStatus: 'PLACED' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED'
  ) => {
    if (!db) return;
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, { status: newStatus });
      toast({
        title: 'Order Status Updated',
        description: `Order #${orderId.substring(
          0,
          6
        )} is now ${newStatus}.`,
      });
    } catch (error) {
      console.error('Error updating status: ', error);
      if (error instanceof Error && error.message.includes('permission-denied')) {
        const contextualError = new FirestorePermissionError({
            operation: 'update',
            path: orderRef.path,
            requestResourceData: { status: newStatus },
        });
        errorEmitter.emit('permission-error', contextualError);
      }
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update order status.',
      });
    }
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Live Orders</h1>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p>No new orders at the moment.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <Card key={order.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span>Order #{order.id.substring(0, 6)}...</span>
                  <Badge
                    variant={
                      order.status === 'CANCELLED'
                        ? 'destructive'
                        : order.status === 'DELIVERED'
                        ? 'secondary'
                        : 'default'
                    }
                  >
                    {order.status}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {order.createdAt?.toDate &&
                    format(order.createdAt.toDate(), 'PPpp')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div>
                  <h4 className="font-semibold">Customer Details</h4>
                  <p>
                    <strong>Name:</strong> {order.customer.name}
                  </p>
                  <p>
                    <strong>Phone:</strong> {order.customer.phone}
                  </p>
                  <p>
                    <strong>Address:</strong> {order.customer.address}
                  </p>
                  {order.customer.landmark && (
                    <p>
                      <strong>Landmark:</strong> {order.customer.landmark}
                    </p>
                  )}
                </div>
                <Separator className="my-4" />
                <div>
                  <h4 className="font-semibold">Order Items</h4>
                  <ul className="space-y-2 mt-2">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between">
                        <span>
                          {item.name} x {item.quantity}
                        </span>
                        <span>Rs.{(item.price * item.quantity).toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                  <Separator className="my-2" />
                   <div className="flex justify-between text-sm">
                        <span>Items Total</span>
                        <span>Rs.{order.itemsTotalPrice.toFixed(2)}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                        <span>Parcel Charge</span>
                        <span>Rs.{order.parcelCharge.toFixed(2)}</span>
                   </div>
                    <div className="flex justify-between text-sm">
                        <span>Delivery Charge</span>
                        <span>Rs.{order.deliveryCharge.toFixed(2)}</span>
                   </div>
                </div>
                <Separator className="my-4" />
                <div className="text-right font-bold text-lg">
                  <p>Grand Total: Rs.{order.totalAmount.toFixed(2)}</p>
                </div>
              </CardContent>
              <CardFooter className="flex-col items-stretch gap-4">
                <div>
                  <label className="text-sm font-medium">
                    Update Status
                  </label>
                  <Select
                    defaultValue={order.status}
                    onValueChange={(
                      value: 'PLACED' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED'
                    ) => handleStatusChange(order.id, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Update Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PLACED">Placed</SelectItem>
                      <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem value="DELIVERED">Delivered</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline">Print</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
