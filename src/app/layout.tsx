import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter, Tiro_Tamil } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/store';
import { isFirebaseConfigured } from '@/lib/firebase/admin';
import { getSessionUser } from '@/lib/auth';
import { StoreProvider } from '@/components/StoreProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { QuickViewModal } from '@/components/QuickViewModal';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { ToastContainer } from '@/components/ToastContainer';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const tiroTamil = Tiro_Tamil({
  subsets: ['tamil', 'latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-tamil',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'NATPAVI BOUTIQUE — Elegance in Every Thread',
    template: '%s | NATPAVI BOUTIQUE',
  },
  description:
    'Discover timeless luxury Kanjeevaram sarees, embroidered kurtis, salwar suits, silk tops, co-ord sets, and accessories at NATPAVI BOUTIQUE.',
  keywords: [
    'Natpavi Boutique',
    'luxury womens fashion India',
    'Kanjeevaram sarees',
    'designer kurtis',
    'salwar suits',
    'silk co-ord sets',
    'luxury boutique',
  ],
  openGraph: {
    title: 'NATPAVI BOUTIQUE — Elegance in Every Thread',
    description: 'அழகில் ஒரு நட்பு, ஆடையில் ஒரு தனித்துவம்!',
    type: 'website',
    locale: 'en_IN',
    siteName: 'NATPAVI BOUTIQUE',
  },
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();
  const user = await getSessionUser();
  const firebaseActive = isFirebaseConfigured();

  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} ${tiroTamil.variable}`}>
      <body className="font-sans bg-ivory text-ink min-h-screen flex flex-col">
        <StoreProvider
          initialSettings={settings}
          initialUser={user}
          isFirebaseActive={firebaseActive}
        >
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickViewModal />
          <WhatsAppButton />
          <ToastContainer />
        </StoreProvider>
      </body>
    </html>
  );
}
