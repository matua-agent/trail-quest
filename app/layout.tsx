import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Trail Quest',
  description: 'Your global hiking bucket list',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-900 text-white min-h-screen`}>
        <nav className="bg-gray-800 border-b border-gray-700 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold text-emerald-400">
              <span>🥾</span>
              <span>Trail Quest</span>
            </Link>
            <div className="flex gap-6">
              <Link href="/" className="text-gray-300 hover:text-emerald-400 transition-colors">
                Trails
              </Link>
              <Link href="/stats" className="text-gray-300 hover:text-emerald-400 transition-colors">
                Stats
              </Link>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
