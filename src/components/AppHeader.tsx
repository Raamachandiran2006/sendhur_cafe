'use client';

import Link from 'next/link';
import Image from 'next/image';
import logo from '../logo.png';

export default function AppHeader() {

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center">
        <Link href="/" className="mr-4 flex items-center">
          <Image src={logo} alt="Sendhur Juice and Snacks Logo" width={50} height={50} className="mr-2" />
          <span className="font-bold text-lg font-headline">Sendhur Juice and Snacks</span>
        </Link>
      </div>
    </header>
  );
}
