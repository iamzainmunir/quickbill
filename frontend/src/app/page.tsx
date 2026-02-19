"use client";

import Link from "next/link";
import { useState, useCallback, useEffect } from "react";
import { InvoiceForm } from "@/components/InvoiceForm";
import { InvoicePreview } from "@/components/InvoicePreview";
import { ThemeToggle } from "@/components/ThemeToggle";
import { trackInvoiceGenerated } from "@/lib/analytics";
import type { InvoicePayload, GenerateInvoiceResponse, InvoiceItem } from "@/types";

import { loadStoredSettings, type StoredSettings } from "@/lib/settings";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const defaultItem: InvoiceItem = { description: "", quantity: 1, rate: 0, amount: 0 };

export default function Home() {
  const [result, setResult] = useState<GenerateInvoiceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState<StoredSettings | null>(null);

  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    items: [{ ...defaultItem }] as InvoiceItem[],
    currency: "PKR",
    countryCode: "PK",
    dueDate: "",
    notes: "",
  });

  useEffect(() => {
    setSettings(loadStoredSettings());
  }, []);

  useEffect(() => {
    if (settings?.currency) setFormData((prev) => ({ ...prev, currency: settings.currency as string }));
    if (settings?.countryCode) setFormData((prev) => ({ ...prev, countryCode: settings.countryCode as string }));
  }, [settings]);

  useEffect(() => {
    const refresh = () => setSettings(loadStoredSettings());
    const onVisible = () => document.visibilityState === "visible" && refresh();
    window.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const handleGenerate = useCallback(async (payload: InvoicePayload) => {
    setError(null);
    setResult(null);
    setLoading(true);
    const s = loadStoredSettings();
    const merged: InvoicePayload = { ...payload };
    if (s) {
      if (s.companyName != null) merged.companyName = s.companyName;
      if (s.companyLogoBase64 != null) merged.companyLogoBase64 = s.companyLogoBase64;
      merged.removeWatermark = s.removeWatermark ?? false;
      merged.pdfFormat = s.pdfFormat ?? "classic";
      if (s.accentColor != null) merged.accentColor = s.accentColor;
    }
    merged.pdfFormat = merged.pdfFormat ?? "classic";
    try {
      const res = await fetch(`${API_URL}/api/generate-invoice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate invoice");
      setResult(data);
      trackInvoiceGenerated();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  const downloadPdf = useCallback(() => {
    if (!result?.pdfBase64) return;
    const link = document.createElement("a");
    link.href = `data:application/pdf;base64,${result.pdfBase64}`;
    link.download = `invoice-${result.invoiceNumber}.pdf`;
    link.click();
  }, [result]);

  const copyWhatsApp = useCallback(async () => {
    if (!result?.whatsappSummary) return;
    await navigator.clipboard.writeText(result.whatsappSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [result]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-brand-600 dark:text-brand-400">
            QuickBill
          </h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/settings"
              className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline"
            >
              Settings
            </Link>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Create invoices in seconds
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <section className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white mb-1">
                New invoice
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                Fill in customer and line items. We’ll generate a PDF and a WhatsApp summary.
              </p>
            </div>
            <InvoiceForm
              formData={formData}
              onFormChange={setFormData}
              onSubmit={handleGenerate}
              disabled={loading}
            />
            {error && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-red-700 dark:text-red-300 text-sm">
                {error}
              </div>
            )}
          </section>

          <section className="lg:sticky lg:top-24 h-fit">
            <InvoicePreview
              result={result}
              loading={loading}
              copied={copied}
              onDownloadPdf={downloadPdf}
              onCopyWhatsApp={copyWhatsApp}
            />
          </section>
        </div>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-auto py-4">
        <div className="max-w-6xl mx-auto px-4 flex justify-center">
          <Link
            href="/privacy"
            className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Privacy Policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
