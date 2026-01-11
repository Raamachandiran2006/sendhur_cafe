import Menu from '@/components/Menu';
import BottomCartBar from '@/components/BottomCartBar';
import LocationGate from '@/components/LocationGate';
import { CartProvider } from '@/context/CartProvider';

export default function Home() {
  return (
    <LocationGate>
      <div className="flex min-h-screen w-full flex-col">
        <main className="flex-1 pb-20">
          <Menu />
        </main>
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background">
          <BottomCartBar />
        </div>
      </div>
    </LocationGate>
  );
}
