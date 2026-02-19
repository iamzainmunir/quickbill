import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — QuickBill",
  description: "QuickBill privacy policy. How we handle your data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-900">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-brand-600 dark:text-brand-400 hover:underline"
          >
            QuickBill
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-8">Privacy Policy</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
          Last updated: February 2025
        </p>

        <div className="prose prose-zinc dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
              Overview
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              QuickBill (&quot;we&quot;, &quot;our&quot;, or &quot;the app&quot;) is an invoice
              generator that helps you create professional invoices. We are committed to protecting
              your privacy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
              Data We Collect
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              When you create an invoice, the data you enter (customer name, email, phone, line
              items, amounts) is sent to our server to generate a PDF. We do not store this data
              permanently. Invoice data is processed in memory and discarded after the PDF is
              generated and returned to you.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
              Data Storage
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              QuickBill does not store invoices or personal data on our servers. All invoice
              generation happens in real time. If you save a PDF to your device, that data remains
              on your device under your control.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
              Third Parties
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              We use standard hosting and analytics services to operate the app. We do not sell or
              share your data with third parties for marketing purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mt-8 mb-3">
              Contact
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              If you have questions about this privacy policy, please contact us through the app
              store listing or our website.
            </p>
          </section>
        </div>

        <div className="mt-12">
          <Link
            href="/"
            className="text-brand-600 dark:text-brand-400 hover:underline font-medium"
          >
            ← Back to QuickBill
          </Link>
        </div>
      </main>
    </div>
  );
}
