'use client';

import Cart from './Cart';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import logo from '../logo.png';

export default function AppHeader() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-28 items-center">
        <Link href="/" className="mr-4 flex items-center">
          <Image src={logo} alt="Sendhur Juice and Snacks Logo" width={100} height={100} className="mr-2" />
          <span className="font-bold text-lg font-headline">Sendhur Juice and Snacks</span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {isClient && <Cart />}
        </div>
      </div>
    </header>
  );
}
