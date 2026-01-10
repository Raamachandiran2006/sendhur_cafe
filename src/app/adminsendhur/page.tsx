'use client';

import { useState, useEffect, useRef } from 'react';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  FirestoreError,
  where,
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
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Loader2, BellRing } from 'lucide-react';

export default function AdminSendhurPage() {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const db = useFirestore();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isRinging, setIsRinging] = useState(false);

  useEffect(() => {
    // Initialize Audio on the client side
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio('/ringtone.mp3');
      audioRef.current.loop = true;
    }
  }, []);

  useEffect(() => {
    if (!db) return;
    const q = query(
      collection(db, 'orders'),
      where('status', 'in', ['PLACED', 'CONFIRMED', 'OUT_FOR_DELIVERY']),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const ordersData: OrderType[] = [];
        let hasUnseenOrder = false;
        querySnapshot.forEach((doc) => {
          const order = { id: doc.id, ...(doc.data() as Omit<OrderType, 'id'>) };
          ordersData.push(order);
          if (order.status === 'PLACED' && !order.isSeen) {
            hasUnseenOrder = true;
          }
        });

        if (hasUnseenOrder && audioRef.current) {
          audioRef.current.play().catch(e => console.error("Audio play failed:", e));
          setIsRinging(true);
        } else if (!hasUnseenOrder && audioRef.current && isRinging) {
          audioRef.current.pause();
          setIsRinging(false);
        }

        setOrders(ordersData);
        setLoading(false);
      },
      (error: FirestoreError) => {
        console.error('Error fetching orders: ', error);
        toast({
          variant: 'destructive',
          title: 'Error fetching orders',
          description: 'Could not load orders from the database.',
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast, db, isRinging]);

  const stopRingtone = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsRinging(false);
  };
  
  const handleMarkAsSeen = async (orderId: string) => {
    if (!db) return;
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, { isSeen: true });
      stopRingtone();
    } catch (error) {
      console.error('Error marking order as seen: ', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update order.',
      });
    }
  };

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
    } catch (error) {
      console.error('Error updating status: ', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update order status.',
      });
    }
  };

  const getStatusBadgeVariant = (status: OrderStatus) => {
    switch (status) {
      case 'CANCELLED':
        return 'destructive';
      case 'DELIVERED':
        return 'secondary';
      case 'CONFIRMED':
      case 'OUT_FOR_DELIVERY':
        return 'default';
      default:
        return 'outline';
    }
  };

  const getCardBorderClass = (status: OrderStatus) => {
    switch (status) {
        case 'CONFIRMED':
        case 'OUT_FOR_DELIVERY':
            return 'border-yellow-500';
        case 'CANCELLED':
            return 'border-red-500';
        case 'DELIVERED':
            return 'border-green-500';
        default:
            return '';
    }
  }

  const renderActionButtons = (order: OrderType) => {
    const isNewUnseen = order.status === 'PLACED' && !order.isSeen;

    if (isNewUnseen) {
        return (
            <Button className="w-full" onClick={() => handleMarkAsSeen(order.id)}>
                <BellRing className="mr-2" /> Mark as Seen
            </Button>
        );
    }
    
    switch (order.status) {
      case 'PLACED':
        return (
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => handleStatusChange(order.id, 'CONFIRMED')}>Accept</Button>
            <Button className="flex-1" variant="destructive" onClick={() => handleStatusChange(order.id, 'CANCELLED')}>Reject</Button>
          </div>
        );
      case 'CONFIRMED':
        return (
          <Button className="w-full" onClick={() => handleStatusChange(order.id, 'OUT_FOR_DELIVERY')}>
            Ready for Delivery
          </Button>
        );
      case 'OUT_FOR_DELIVERY':
        return (
          <Button className="w-full" onClick={() => handleStatusChange(order.id, 'DELIVERED')}>
            Deliver
          </Button>
        );
      case 'DELIVERED':
      case 'CANCELLED':
      default:
        return null; // No actions for completed or cancelled orders
    }
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Live Orders</h1>

      {loading ? (
        <div className="flex justify-center items-center h-48">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p>No new orders at the moment.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <Card key={order.id} className={cn("flex flex-col border-2", getCardBorderClass(order.status), (order.status === 'PLACED' && !order.isSeen) && 'animate-pulse border-primary')}>
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span>Order #{order.numericId}</span>
                  <Badge
                    variant={getStatusBadgeVariant(order.status)}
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
                {renderActionButtons(order)}
                <Button variant="outline">Print</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
