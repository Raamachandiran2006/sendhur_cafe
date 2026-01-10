import type { Metadata } from 'next';
import AdminSidebar from '@/components/AdminSidebar';
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: 'Admin Panel | Sendhur Juice and Snacks',
  description: 'Live order tracking for Sendhur Juice and Snacks.',
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <FirebaseClientProvider>
        <AdminSidebar>{children}</AdminSidebar>
    </FirebaseClientProvider>
  );
}
