import Image from 'next/image';

export default function AppHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex h-20 items-center border-b bg-background/95 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex items-center gap-4">
        <Image src="/logo.png" alt="Sendhur Juice and Snacks Logo" width={50} height={50} />
        <h1 className="text-xl font-bold">Sendhur Juice and Snacks</h1>
      </div>
    </header>
  );
}
