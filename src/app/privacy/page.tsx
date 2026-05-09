import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "Privacy Policy | Ali's Kebab House",
  description: 'How we handle your personal data at Ali\'s Kebab House, Honiton',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/" className="text-sm text-brand-500 hover:text-brand-600 mb-6 inline-block">← Back to home</Link>
      <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-warm-light mb-8">Last updated: May 2026</p>

      <div className="prose prose-sm max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">1. Who We Are</h2>
          <p>
            Ali&apos;s Kebab House (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) operates
            this ordering website. We are a takeaway at 135A High Street, Honiton, Devon, EX14 1HR.
            We are the data controller for personal data collected through this site.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">2. What Data We Collect</h2>
          <p>When you place an order, we collect:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Your name and email address</li>
            <li>Your phone number (optional)</li>
            <li>Your delivery address (if you choose delivery)</li>
            <li>Your order history and preferences</li>
            <li>Allergy information you provide</li>
            <li>Payment information (processed securely by Stripe — we do not store card details)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">3. How We Use Your Data</h2>
          <p>We use your data to:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Process and fulfil your orders</li>
            <li>Send order confirmation and updates</li>
            <li>Send marketing emails (only if you opt in)</li>
            <li>Improve our menu and service based on order patterns</li>
            <li>Comply with legal obligations</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">4. Legal Basis</h2>
          <p>Under UK GDPR, we process your data on the following lawful bases:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li><strong>Contract:</strong> To fulfil your order</li>
            <li><strong>Consent:</strong> For marketing emails (you can withdraw anytime)</li>
            <li><strong>Legitimate interest:</strong> To improve our service</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">5. Data Sharing</h2>
          <p>We share your data only with:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li><strong>Stripe</strong> — for payment processing (Stripe&apos;s privacy policy applies)</li>
            <li><strong>Supabase</strong> — our database provider (data stored in EU)</li>
            <li><strong>Resend</strong> — for sending order confirmation emails</li>
          </ul>
          <p className="mt-2">We never sell your data to third parties.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">6. Data Retention</h2>
          <p>
            We retain order data for 7 years (legal requirement for financial records).
            Marketing consent data is kept until you withdraw consent.
            You can request deletion of your personal data at any time by contacting us.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">7. Your Rights</h2>
          <p>Under UK GDPR, you have the right to:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Object to processing</li>
            <li>Withdraw marketing consent</li>
            <li>Lodge a complaint with the ICO</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">8. Cookies</h2>
          <p>
            We use essential cookies only — for basket persistence and authentication.
            We do not use tracking or advertising cookies.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">9. Contact</h2>
          <p>
            For any privacy queries, contact us at{' '}
            <a href="mailto:orders@aliskebabhoniton.co.uk" className="text-brand-500 hover:underline">
              orders@aliskebabhoniton.co.uk
            </a>{' '}
            or call <a href="tel:0140443518" className="text-brand-500 hover:underline">01404 43518</a>.
          </p>
          <p className="mt-1">
            Ali&apos;s Kebab House, 135A High Street, Honiton, Devon, EX14 1HR.
          </p>
        </section>
      </div>
    </div>
  );
}
