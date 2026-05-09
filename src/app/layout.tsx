import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { BasketDrawer } from '@/components/basket/BasketDrawer';
import { BasketProvider } from '@/components/basket/BasketProvider';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: {
    default: "Ali's Kebab House | Honiton Takeaway — Order Online",
    template: "%s | Ali's Kebab House",
  },
  description:
    "Fresh kebabs, pizzas, burgers, and takeaway favourites from 135A High Street, Honiton. Order direct, skip the middleman. Collection & delivery available.",
  keywords: [
    'kebab Honiton',
    'pizza takeaway Honiton',
    'burger takeaway Honiton',
    'food delivery Honiton',
    'takeaway Honiton',
    'Ali\'s Kebab House',
    'High Street Honiton',
    'late night food Honiton',
    'best kebab Honiton',
  ],
  openGraph: {
    title: "Ali's Kebab House — Honiton's Go-To Kebab Takeaway",
    description:
      'Fresh grilled kebabs, loaded pizzas, burgers, and takeaway favourites. Order direct from 135A High Street, Honiton.',
    siteName: "Ali's Kebab House",
    locale: 'en_GB',
    type: 'website',
  },
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://aliskebabhoniton.co.uk' },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: "Ali's Kebab House",
  image: 'https://aliskebabhoniton.co.uk/images/og-image.jpg',
  '@id': 'https://aliskebabhoniton.co.uk',
  url: 'https://aliskebabhoniton.co.uk',
  telephone: '0140443518',
  priceRange: '£',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '135A High Street',
    addressLocality: 'Honiton',
    addressRegion: 'Devon',
    postalCode: 'EX14 1HR',
    addressCountry: 'GB',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 50.7994494,
    longitude: -3.190531,
  },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Monday', opens: '15:30', closes: '23:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Tuesday', opens: '15:30', closes: '23:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Wednesday', opens: '15:30', closes: '23:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Thursday', opens: '15:30', closes: '23:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Friday', opens: '15:30', closes: '01:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '15:30', closes: '01:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '15:30', closes: '23:00' },
  ],
  servesCuisine: ['Kebab', 'Pizza', 'Burger'],
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    reviewCount: '2636',
  },
  potentialAction: {
    '@type': 'OrderAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://aliskebabhoniton.co.uk/menu',
      inLanguage: 'en-GB',
      actionPlatform: ['http://schema.org/DesktopWebPlatform', 'http://schema.org/MobileWebPlatform'],
    },
    deliveryMethod: ['http://purl.org/goodrelations/v1#DeliveryModePickUp', 'http://purl.org/goodrelations/v1#DeliveryModeOwnFleet'],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let logoUrl: string | null = null;
  try {
    const supabase = await createClient();
    const { data: store } = await supabase.from('stores').select('logo_url').limit(1).single();
    logoUrl = store?.logo_url || null;
  } catch { /* offline fallback */ }

  return (
    <html lang="en-GB">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700;9..144,800;9..144,900&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen flex flex-col">
        <BasketProvider>
          <Header logoUrl={logoUrl} />
          <main className="flex-1">{children}</main>
          <Footer />
          <BasketDrawer />
        </BasketProvider>
      </body>
    </html>
  );
}
