'use client';

import Cart from './Cart';
import Link from 'next/link';
import Image from 'next/image';

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-4 flex items-center">
          <Image src="/logo.png" alt="Sendhur Juice and Snacks Logo" width={40} height={40} className="mr-2" />
          <span className="font-bold text-lg font-headline">Sendhur Juice and Snacks</span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <Cart />
        </div>
      </div>
    </header>
  );
}
