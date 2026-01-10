'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DeliveryBoyPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Delivery Boy Management</h1>
      <Card>
        <CardHeader>
          <CardTitle>Delivery Staff</CardTitle>
          <CardDescription>
            Manage your delivery staff from here. This feature is coming soon.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>You will be able to add, edit, and track your delivery personnel from this page.</p>
        </CardContent>
      </Card>
    </div>
  );
}
