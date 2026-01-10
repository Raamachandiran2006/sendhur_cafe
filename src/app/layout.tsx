import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { CartProvider } from '@/context/CartProvider';
import PwaRegistry from '@/components/PwaRegistry';
import { FirebaseClientProvider } from '@/firebase';
import OrderConfirmation from '@/components/OrderConfirmation';

export const metadata: Metadata = {
  title: 'Pizza, Burger & Juice Delivery in Chinnasalem | Sendhur Juice and Snacks',
  description: 'Pizza delivered to your door.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FF7043" />
        <PwaRegistry />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <CartProvider>
            {children}
            <Toaster />
            <OrderConfirmation />
          </CartProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
