'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import type { ChargesType } from '@/lib/types';

const formSchema = z.object({
  parcelCharge: z.coerce.number().min(0, 'Parcel charge must be a positive number.'),
  deliveryCharge: z.coerce.number().min(0, 'Delivery charge must be a positive number.'),
});

type ChargesFormValues = z.infer<typeof formSchema>;

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const form = useForm<ChargesFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      parcelCharge: 0,
      deliveryCharge: 0,
    },
  });

  useEffect(() => {
    async function fetchCharges() {
      try {
        const chargesRef = doc(db, 'settings', 'charges');
        const docSnap = await getDoc(chargesRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as ChargesType;
          form.reset(data);
        }
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error fetching settings',
          description: 'Could not load charges from the database.',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchCharges();
  }, [form, toast]);

  const onSubmit = async (values: ChargesFormValues) => {
    setIsSubmitting(true);
    try {
      const chargesRef = doc(db, 'settings', 'charges');
      await setDoc(chargesRef, values, { merge: true });
      toast({
        title: 'Settings Saved!',
        description: 'Parcel and delivery charges have been updated.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description:
          error instanceof Error
            ? error.message
            : 'There was a problem saving your settings.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Charges</CardTitle>
          <CardDescription>
            Set the parcel and delivery charges for all orders.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-24">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="parcelCharge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parcel Charge (Rs.)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="deliveryCharge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery Charge (Rs.)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Changes
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
