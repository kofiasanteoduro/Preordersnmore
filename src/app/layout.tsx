
import './globals.css';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Toaster } from '@/components/ui/toaster';
import { CartProvider } from '@/contexts/CartContext';
import { FirebaseClientProvider } from '@/firebase';
import { ProductCategoriesProvider } from '@/contexts/ProductCategoriesContext';
import { ChatWidget } from '@/components/chat-widget';

export const metadata: Metadata = {
  title: 'Pre-orders N More',
  description: 'E-commerce for pre-orders',
  manifest: '/manifest.json',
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
    <html lang="en" className="h-full dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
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
