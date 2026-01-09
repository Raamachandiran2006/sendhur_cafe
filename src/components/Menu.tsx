import { menuData } from '@/lib/data';
import MenuItemCard from './MenuItemCard';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import Image from 'next/image';
import { MapPin } from 'lucide-react';

export default function Menu() {
  const categories = ['Juices', 'Milkshakes', 'Combos'];
  const itemsByCategory = categories.map((category) => ({
    category,
    items: menuData.filter((item) => item.category === category),
  }));

  return (
    <section className="container pt-0">
      <div className="flex items-center text-left py-2">
        <Image src="/logo.png" alt="Sendhur Juice and Snacks Logo" width={50} height={50} className="mr-4" />
        <h1 className="text-lg font-bold tracking-tight sm:text-xl md:text-2xl font-headline">
            Sendhur Juice and Snacks
        </h1>
      </div>
      <Separator className="my-2" />

      <div className="relative mt-8 mb-8 text-left rounded-lg bg-gradient-to-b from-primary to-accent p-2 text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 z-0">
            <span className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 text-4xl opacity-20">🍕</span>
            <span className="absolute top-3/4 left-1/4 -translate-x-1/2 -translate-y-1/2 text-2xl opacity-20">🍕</span>
            <span className="absolute top-1/2 left-3/4 -translate-x-1/2 -translate-y-1/2 text-5xl opacity-20">🍕</span>
            <span className="absolute top-1/4 right-1/4 translate-x-1/2 -translate-y-1/2 text-3xl opacity-20">🍕</span>
            <span className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 text-2xl opacity-20">🍕</span>
            <span className="absolute top-10 left-10 text-2xl opacity-20">🍕</span>
            <span className="absolute bottom-10 right-10 text-4xl opacity-20">🍕</span>
        </div>
        <h2 className="relative z-10 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl font-headline p-2 text-left flex items-center">
          Pizza, Burger & Fresh Juice Home Delivery in Chinnasalem <MapPin className="inline-block ml-2 h-8 w-8" />
        </h2>
      </div>

      <div className="sticky top-0 z-30 bg-background/95 px-4 py-4 mb-8 -mx-4 sm:mx-0 flex justify-center gap-4 border-b">
        <Button variant="outline" className="rounded-full h-9">Offers</Button>
        <Button className="rounded-full h-9">Menu</Button>
      </div>

      <div className="space-y-12">
        {itemsByCategory.map(({ category, items }) => (
          <div key={category}>
            <h3 className="text-2xl font-bold tracking-tight sm:text-3xl mb-6 font-headline">
              {category}
            </h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
