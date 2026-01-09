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
    <section className="container py-8 md:py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl font-headline">
          Pizza, Burger & Juice Home Delivery in Chinnasalem
        </h1>
      </div>

      <div className="sticky top-20 z-30 bg-background/95 backdrop-blur-sm -mx-4 sm:mx-0 px-4 py-4 mb-8 flex justify-center gap-4 border-b">
        <Button variant="outline" size="lg" className="rounded-full">Offers</Button>
        <Button size="lg" className="rounded-full">Menu</Button>
      </div>

      <div className="space-y-12">
        {itemsByCategory.map(({ category, items }) => (
          <div key={category}>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl mb-6 font-headline">
              {category}
            </h2>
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
