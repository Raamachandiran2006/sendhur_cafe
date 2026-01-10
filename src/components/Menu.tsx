'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import type { MenuItemType, CategoryType } from '@/lib/types';
import MenuItemCard from './MenuItemCard';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import Image from 'next/image';
import { Instagram, MapPin, Phone } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Skeleton } from './ui/skeleton';

export default function Menu() {
  const [menuData, setMenuData] = useState<MenuItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryType[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "menuItems"), (snapshot) => {
      const items: MenuItemType[] = [];
      const uniqueCategories = new Map<string, CategoryType>();
      
      snapshot.forEach((doc) => {
        const item = { id: doc.id, ...(doc.data() as any) };
        items.push(item);
        if (item.category && !uniqueCategories.has(item.category)) {
          // Fallback for categories not in the initial list
          uniqueCategories.set(item.category, { name: item.category, order: (uniqueCategories.size + 1) * 10 });
        }
      });

      // Update categories from Firestore data, preserving existing order if available
      setCategories(prevCategories => {
        const categoryMap = new Map<string, CategoryType>(prevCategories.map(c => [c.name, c]));
        uniqueCategories.forEach((cat, name) => {
          if (!categoryMap.has(name)) {
            categoryMap.set(name, cat);
          }
        });
        // A real implementation might fetch categories from its own collection
        // For now, we dynamically build and sort
        const dbCategories = items.map(i => i.category);
        const allCategories = new Map<string, CategoryType>();

        items.forEach(item => {
          if(!allCategories.has(item.category)) {
            // This is a bit of a hack. In a real app, categories and their order
            // should be stored in their own collection in Firestore.
            // We are trying to find a pre-defined order, or assigning a high number
            const existingCat = Array.from(categoryMap.values()).find(c => c.name === item.category);
            allCategories.set(item.category, {
              name: item.category,
              order: existingCat ? existingCat.order : 99,
            });
          }
        });

        return Array.from(allCategories.values()).sort((a,b) => a.order - b.order);
      });
      
      setMenuData(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const itemsByCategory = categories.map(({ name }) => ({
    category: name,
    items: menuData.filter((item) => item.category === name),
  }));

  return (
    <section className="container pt-0">
      <div className="flex items-center text-left py-2">
        <Image src="/logo.png" alt="Sendhur Juice and Snacks Logo" width={80} height={80} className="mr-4" />
        <div className="flex-grow">
          <h1 className="text-lg font-bold tracking-tight sm:text-xl md:text-2xl font-headline">
              Sendhur Juice and Snacks
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <a href="tel:+919363338636">
            <Button variant="outline" size="icon">
              <Phone className="h-5 w-5" />
              <span className="sr-only">Call</span>
            </Button>
          </a>
          <a href="https://www.instagram.com/sendhur_juice_and_snacks/" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="icon">
              <Instagram className="h-5 w-5" />
              <span className="sr-only">Instagram</span>
            </Button>
          </a>
        </div>
      </div>
      <Separator />

      <div className="relative mt-4 mb-4 text-left rounded-lg bg-gradient-to-b from-primary to-accent text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 z-0">
            <span className="absolute top-[10%] left-[5%] text-lg sm:text-2xl opacity-20">🍕</span>
            <span className="absolute top-[20%] left-[80%] text-xl sm:text-4xl opacity-20">🍕</span>
            <span className="absolute top-[50%] left-[40%] text-lg sm:text-3xl opacity-20">🍕</span>
            <span className="absolute top-[65%] left-[10%] text-xl sm:text-4xl opacity-20">🍕</span>
            <span className="absolute top-[75%] left-[90%] text-lg sm:text-2xl opacity-20">🍕</span>
            <span className="absolute top-[90%] left-[50%] text-lg sm:text-3xl opacity-20">🍕</span>
            <span className="absolute top-[5%] left-[95%] text-lg sm:text-2xl opacity-20">🍕</span>
        </div>
        <h2 className="relative z-10 text-xl sm:text-2xl font-bold tracking-tight font-headline p-2 sm:p-4 text-left">
          Pizza, Burger &amp; Fresh Juice Home Delivery in Chinnasalem<MapPin className="inline-block ml-2 h-5 w-5 sm:h-6 sm:w-6" />
        </h2>
      </div>

      <div className="sticky top-0 z-30 bg-background/95 py-2 mb-8">
        <div className="flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground w-full">
            <Button variant="ghost" className="flex-1 items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">Offers</Button>
            <Button className="flex-1 items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">Menu</Button>
        </div>
      </div>

      <div className="space-y-12">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-8 w-1/4" />
              <div className="flex gap-4">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="space-y-2">
                    <Skeleton className="h-32 w-40" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          itemsByCategory.map(({ category, items }) => (
            items.length > 0 && (
            <div key={category}>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl mb-6 font-headline">
                {category}
              </h3>
              <Carousel
                opts={{
                  align: 'start',
                  loop: false,
                }}
                className="w-full"
              >
                <CarouselContent>
                  {items.map((item, index) => (
                    <CarouselItem key={index} className="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
                      <div className="p-1 h-full">
                        <MenuItemCard item={item} />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="hidden md:flex" />
                <CarouselNext className="hidden md:flex" />
              </Carousel>
            </div>
            )
          ))
        )}
      </div>
    </section>
  );
}
