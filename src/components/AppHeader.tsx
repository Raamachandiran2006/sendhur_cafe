import { GlassWater } from 'lucide-react';
import Cart from './Cart';

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex items-center">
          <GlassWater className="h-6 w-6 mr-2 text-primary" />
          <span className="font-bold text-lg font-headline">Sendhur Juice and Snacks</span>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <Cart />
        </div>
      </div>
    </header>
  );
}
