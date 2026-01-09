import AppHeader from '@/components/AppHeader';
import Menu from '@/components/Menu';
import BottomCartBar from '@/components/BottomCartBar';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 pt-20 pb-20">
        <Menu />
      </main>
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background">
        <BottomCartBar />
      </div>
    </div>
  );
}
