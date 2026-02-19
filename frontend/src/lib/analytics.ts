/**
 * Basic analytics placeholder for MVP.
 * Replace with your analytics provider (e.g. Google Analytics, Plausible, PostHog).
 */
export function trackEvent(name: string, props?: Record<string, string | number>) {
  if (typeof window !== "undefined" && process.env.NODE_ENV === "production") {
    // Placeholder: add your analytics call here
    console.debug("[analytics]", name, props);
  }
}

export function trackInvoiceGenerated() {
  trackEvent("invoice_generated");
}
