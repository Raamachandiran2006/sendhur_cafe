import AppHeader from '@/components/AppHeader';
import Menu from '@/components/Menu';
import { Separator } from '@/components/ui/separator';
import BottomCartBar from '@/components/BottomCartBar';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 pt-20">
        <Menu />
      </main>
      <footer className="bg-background sticky bottom-0 border-t">
        <BottomCartBar />
        <Separator />
        <div className="container flex items-center justify-center py-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Sendhur Juice and Snacks. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
