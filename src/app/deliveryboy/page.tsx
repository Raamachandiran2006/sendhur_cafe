'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  where,
  FirestoreError,
  doc,
  updateDoc,
} from 'firebase/firestore';
import type { OrderType, OrderStatus } from '@/lib/types';
import { useFirestore } from '@/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function DeliveryBoyPage() {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const db = useFirestore();
  const [showCashCalculator, setShowCashCalculator] = useState<string | null>(null);
  const [showUpiQr, setShowUpiQr] = useState<string | null>(null);
  const [customerPaid, setCustomerPaid] = useState<number | string>('');

  useEffect(() => {
    if (!db) return;

    const q = query(
      collection(db, 'orders'),
      where('status', '==', 'OUT_FOR_DELIVERY'),
      orderBy('createdAt', 'desc')
    );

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
        console.error('Error fetching delivery orders: ', error);
        toast({
          variant: 'destructive',
          title: 'Error fetching orders',
          description: 'Could not load delivery orders from the database.',
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [db, toast]);

  const handleStatusChange = async (
    orderId: string,
    newStatus: OrderStatus
  ) => {
    if (!db) return;
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, { status: newStatus });
      toast({
        title: 'Order Status Updated',
        description: `Order #${orderId} is now ${newStatus}.`,
      });
      // Close calculator or QR on successful status change
      setShowCashCalculator(null);
      setShowUpiQr(null);
      setCustomerPaid('');
    } catch (error) {
      console.error('Error updating status: ', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update order status.',
      });
    }
  };
  
  const handleCashClick = (orderId: string) => {
    setShowUpiQr(null); // Close UPI QR if open
    if (showCashCalculator === orderId) {
        setShowCashCalculator(null);
        setCustomerPaid('');
    } else {
        setShowCashCalculator(orderId);
        setCustomerPaid('');
    }
  };
  
  const handleUpiClick = (orderId: string) => {
    setShowCashCalculator(null); // Close cash calc if open
    if (showUpiQr === orderId) {
        setShowUpiQr(null);
    } else {
        setShowUpiQr(orderId);
    }
  };

  const calculateReturnAmount = (total: number) => {
    const paid = Number(customerPaid);
    if (!isNaN(paid) && paid >= total) {
      return (paid - total).toFixed(2);
    }
    return '0.00';
  };

  const generateUpiQrUrl = (order: OrderType) => {
    const upiId = 'sendhurjuiceandsnacks@okaxis';
    const payeeName = 'Sendhur Juice and Snacks';
    const amount = order.totalAmount.toFixed(2);
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiUrl)}`;
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Orders for Delivery</h1>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center">No orders are currently out for delivery.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <Card key={order.id} className="flex flex-col border-2 border-yellow-500">
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span>Order #{order.numericId}</span>
                   <Badge>OUT FOR DELIVERY</Badge>
                </CardTitle>
                <CardDescription>
                  {order.createdAt?.toDate &&
                    format(order.createdAt.toDate(), 'PPpp')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div>
                  <h4 className="font-semibold text-lg">Customer Details</h4>
                   <div className="flex items-center justify-between">
                        <p className="text-xl font-bold">{order.customer.name}</p>
                        <a href={`tel:${order.customer.phone}`}>
                            <Button size="icon" variant="outline">
                                <Phone className="h-5 w-5" />
                                <span className="sr-only">Call Customer</span>
                            </Button>
                        </a>
                   </div>
                  <p className="text-muted-foreground">{order.customer.phone}</p>
                  <p className="mt-2">
                    <strong className="block">Address:</strong> {order.customer.address}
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
                </div>
                <Separator className="my-4" />
                <div className="text-right font-bold text-xl">
                  <p>Collect: Rs.{order.totalAmount.toFixed(2)}</p>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-4 items-stretch">
                <div className="flex gap-2 w-full">
                    <Button
                        className="flex-1"
                        variant={showCashCalculator === order.id ? 'secondary' : 'outline'}
                        onClick={() => handleCashClick(order.id)}
                    >
                        Cash
                    </Button>
                    <Button 
                        className="flex-1" 
                        variant={showUpiQr === order.id ? 'secondary' : 'outline'}
                        onClick={() => handleUpiClick(order.id)}
                    >
                        UPI
                    </Button>
                </div>
                {showCashCalculator === order.id && (
                    <div className="p-4 border rounded-md bg-background space-y-4">
                        <h4 className="font-semibold text-center">Cash Calculator</h4>
                        <div className="grid gap-2">
                            <Label htmlFor={`customer-paid-${order.id}`}>Customer Paid (Rs.)</Label>
                            <Input
                                id={`customer-paid-${order.id}`}
                                type="number"
                                placeholder="Enter amount received"
                                value={customerPaid}
                                onChange={(e) => setCustomerPaid(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label>Return Amount (Rs.)</Label>
                            <div className="p-2 h-10 border rounded-md bg-muted text-lg font-bold flex items-center">
                               {calculateReturnAmount(order.totalAmount)}
                            </div>
                        </div>
                        <Button className="w-full" onClick={() => handleStatusChange(order.id, 'DELIVERED')}>Collected</Button>
                    </div>
                )}
                {showUpiQr === order.id && (
                  <div className="p-4 border rounded-md bg-background space-y-4">
                    <h4 className="font-semibold text-center">Scan to Pay with UPI</h4>
                    <div className="flex justify-center">
                        <Image 
                            src={generateUpiQrUrl(order)}
                            alt="UPI QR Code"
                            width={200}
                            height={200}
                        />
                    </div>
                    <Button className="w-full" onClick={() => handleStatusChange(order.id, 'DELIVERED')}>Collected</Button>
                  </div>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
