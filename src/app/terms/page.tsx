import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "Terms of Use | Ali's Kebab House",
  description: 'Terms and conditions for using Ali\'s Kebab House online ordering',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/" className="text-sm text-brand-500 hover:text-brand-600 mb-6 inline-block">← Back to home</Link>
      <h1 className="text-3xl font-bold mb-2">Terms of Use</h1>
      <p className="text-warm-light mb-8">Last updated: May 2026</p>

      <div className="prose prose-sm max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">1. About These Terms</h2>
          <p>
            These terms apply when you use our website to order food from
            Ali&apos;s Kebab House, 135A High Street, Honiton, Devon, EX14 1HR.
            By placing an order, you agree to these terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">2. Ordering</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>All orders are subject to availability</li>
            <li>Prices are as shown on the menu at time of ordering</li>
            <li>We reserve the right to refuse or cancel orders</li>
            <li>Minimum order for delivery: £5.00</li>
            <li>Delivery charge: £2.00 within our delivery area</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">3. Delivery & Collection</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>Collection: approximately 15 minutes after ordering</li>
            <li>Delivery: approximately 30 minutes (may vary at peak times)</li>
            <li>Delivery available within our delivery area only</li>
            <li>Please check your order on collection/delivery — report issues immediately</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">4. Payment</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>We accept online card payment via Stripe and cash on collection</li>
            <li>Card payments are processed securely — we do not store card details</li>
            <li>All prices include VAT where applicable</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">5. Allergies & Dietary Requirements</h2>
          <p>
            Please inform us of any allergies or dietary requirements when ordering.
            While we take care to accommodate requests, our kitchen handles allergens
            including gluten, dairy, eggs, nuts, sesame, and sulphites. We cannot
            guarantee allergen-free meals. If you have a severe allergy, please call
            us on <a href="tel:0140443518" className="text-brand-500 hover:underline">01404 43518</a> to discuss before ordering.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">6. Cancellation & Refunds</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>You may cancel before your order is confirmed (status changes to &ldquo;preparing&rdquo;)</li>
            <li>If there is an issue with your order, contact us immediately</li>
            <li>Refunds are at our discretion and assessed case by case</li>
            <li>Contact us on 01404 43518 for any order issues</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">7. Website Use</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>Do not misuse the website (hacking, scraping, placing fake orders)</li>
            <li>We may suspend access for misuse</li>
            <li>The website is provided &ldquo;as is&rdquo; — we aim for accuracy but don&apos;t guarantee it</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">8. Liability</h2>
          <p>
            To the fullest extent permitted by law, Ali&apos;s Kebab House is not liable for
            indirect or consequential losses. Our total liability for any claim is limited
            to the value of the order in question. Nothing in these terms limits our liability
            for death or personal injury caused by negligence, or for fraud.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">9. Changes</h2>
          <p>
            We may update these terms from time to time. The latest version will always
            be available on this page. Continued use after changes means you accept them.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mt-8 mb-3">10. Contact</h2>
          <p>
            Ali&apos;s Kebab House, 135A High Street, Honiton, Devon, EX14 1HR<br />
            Phone: <a href="tel:0140443518" className="text-brand-500 hover:underline">01404 43518</a><br />
            Email: <a href="mailto:orders@aliskebabhoniton.co.uk" className="text-brand-500 hover:underline">orders@aliskebabhoniton.co.uk</a>
          </p>
        </section>
      </div>
    </div>
  );
}
