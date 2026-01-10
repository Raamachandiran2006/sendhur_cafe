'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import type { OrderType } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';

type OrderWithId = OrderType & { id: string };

export default function AdminSendhurPage() {
  const [orders, setOrders] = useState<OrderWithId[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const ordersData: OrderWithId[] = [];
        querySnapshot.forEach((doc) => {
          ordersData.push({ id: doc.id, ...(doc.data() as OrderType) });
        });
        setOrders(ordersData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching orders: ', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Panel - Live Orders</h1>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span>Order #{order.id.substring(0, 6)}...</span>
                  <Badge>{order.status}</Badge>
                </CardTitle>
                <CardDescription>
                  {order.createdAt?.toDate &&
                    format(order.createdAt.toDate(), 'PPpp')}
                </CardDescription>
              </CardHeader>
              <CardContent>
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
                      </li>
                    ))}
                  </ul>
                </div>
                <Separator className="my-4" />
                <div className="text-right font-bold text-lg">
                  <p>Total: ₹{order.totalAmount.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
