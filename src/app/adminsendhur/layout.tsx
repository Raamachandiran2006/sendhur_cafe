import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Panel | Sendhur Juice and Snacks',
  description: 'Live order tracking for Sendhur Juice and Snacks.',
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <section>{children}</section>;
}
