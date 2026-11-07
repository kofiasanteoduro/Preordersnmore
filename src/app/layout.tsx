
import './globals.css';
import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Toaster } from '@/components/ui/toaster';
import { CartProvider } from '@/contexts/CartContext';
import { FirebaseClientProvider } from '@/firebase';
import { ProductCategoriesProvider } from '@/contexts/ProductCategoriesContext';
import { ChatWidget } from '@/components/chat-widget';

const sansFont = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const displayFont = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Angebote',
  description: 'Angebote - E-commerce platform for pre-orders, negotiated offers, and exclusive deals',
  manifest: '/manifest.json',
  openGraph: {
    title: 'Angebote',
    description: 'Angebote - E-commerce platform for pre-orders, negotiated offers, and exclusive deals',
  },
};

// This is now a standard, non-async Server Component.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Data fetching has been moved to the specific pages that need it.
  // The categories are now either static in the header or derived on the products page.
  return (
    <html lang="en" className={`${sansFont.variable} ${displayFont.variable} h-full`}>
      <body className="font-body antialiased h-full flex flex-col">
        <FirebaseClientProvider>
          {/* The categories provider now just sets up the context for the client */}
          <ProductCategoriesProvider>
            <CartProvider>
              <Header />
              <main className="flex-grow">{children}</main>
              <Footer />
              <Toaster />
              <ChatWidget />
            </CartProvider>
          </ProductCategoriesProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
