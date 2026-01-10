import type { Metadata } from 'next';
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: 'Delivery Orders | Sendhur Juice and Snacks',
  description: 'Current orders out for delivery.',
};

export default function DeliveryBoyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
