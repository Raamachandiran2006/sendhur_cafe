import { menuData } from '@/lib/data';
import MenuItemCard from './MenuItemCard';
import { Button } from './ui/button';
import { Separator } from './ui/separator';

export default function Menu() {
  const categories = ['Juices', 'Milkshakes', 'Combos'];
  const itemsByCategory = categories.map((category) => ({
    category,
    items: menuData.filter((item) => item.category === category),
  }));

  return (
    <section className="container pt-8 md:pt-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl font-headline">
            Sendhur Juice and Snacks
        </h1>
        <Separator className="my-4" />
      </div>

      <div className="mb-8 text-center rounded-lg bg-gradient-to-b from-primary to-accent p-8 text-primary-foreground">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl font-headline">
          Pizza, Burger & Juice Home Delivery in Chinnasalem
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
