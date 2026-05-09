import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Kitchen Display | Ali's Kebab House",
  description: 'Real-time order management for the kitchen',
  robots: { index: false, follow: false },
};

export default function ChefLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
