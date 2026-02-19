"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { COUNTRIES, CURRENCIES } from "@/lib/currencies";
import { saveStoredSettings, loadStoredSettings } from "@/lib/settings";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FormatPreview } from "@/components/FormatPreview";

const MODERN_DEFAULT_ACCENT = "#095538";

export interface AppSettings {
  countryCode: string;
  currency: string;
  companyName: string;
  companyEmail: string;
  removeWatermark: boolean;
  pdfFormat: string;
  companyLogoBase64?: string;
  accentColor: string;
}

const defaultSettings: AppSettings = {
  countryCode: "PK",
  currency: "PKR",
  companyName: "",
  companyEmail: "",
  removeWatermark: false,
  pdfFormat: "classic",
  accentColor: MODERN_DEFAULT_ACCENT,
};

function loadSettings(): AppSettings {
  const s = loadStoredSettings();
  if (!s) return defaultSettings;
  return {
    ...defaultSettings,
    countryCode: s.countryCode ?? defaultSettings.countryCode,
    currency: s.currency ?? defaultSettings.currency,
    companyName: s.companyName ?? defaultSettings.companyName,
    companyEmail: s.companyEmail ?? defaultSettings.companyEmail,
    removeWatermark: s.removeWatermark ?? defaultSettings.removeWatermark,
    pdfFormat: s.pdfFormat ?? defaultSettings.pdfFormat,
    companyLogoBase64: s.companyLogoBase64,
    accentColor: s.accentColor ?? defaultSettings.accentColor,
  };
}

function saveSettings(s: AppSettings) {
  saveStoredSettings({
    countryCode: s.countryCode,
    currency: s.currency,
    companyName: s.companyName,
    companyEmail: s.companyEmail,
    removeWatermark: s.removeWatermark,
    pdfFormat: s.pdfFormat,
    companyLogoBase64: s.companyLogoBase64,
    accentColor: s.accentColor,
  });
}

export default function SettingsPage() {
  const [draft, setDraft] = useState<AppSettings>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(loadSettings());
  }, []);

  const update = (k: keyof AppSettings, v: string | boolean | undefined) => {
    setDraft((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "countryCode") {
        const country = COUNTRIES.find((c) => c.code === v);
        if (country) next.currency = country.currency;
      }
      return next;
    });
  };

  const handleSave = () => {
    saveSettings(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500";

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-900 text-zinc-900 dark:text-zinc-100 font-sans">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-600 dark:text-brand-400 hover:underline">
            QuickBill
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Settings</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Settings</h1>

        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Appearance</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Use the Light / Dark / System theme toggle in the header above.
          </p>
        </section>

        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Location & Currency</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">Country</label>
              <select
                value={draft.countryCode}
                onChange={(e) => update("countryCode", e.target.value)}
                className={inputClass}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.currency})
                  </option>
                ))}
              </select>
              <p className="text-xs text-zinc-500 mt-1">Default currency updates based on country.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">Currency</label>
              <select
                value={draft.currency}
                onChange={(e) => update("currency", e.target.value)}
                className={inputClass}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol}) - {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Company</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">Company name</label>
              <input
                type="text"
                value={draft.companyName}
                onChange={(e) => update("companyName", e.target.value)}
                placeholder="Your Company Name"
                className={inputClass}
              />
              <p className="text-xs text-zinc-500 mt-1">Shown on PDF header. Leave empty for &quot;QuickBill&quot;.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">Company logo</label>
              <div className="flex items-center gap-4">
                {draft.companyLogoBase64 && (
                  <img
                    src={`data:image/png;base64,${draft.companyLogoBase64}`}
                    alt="Logo"
                    className="h-12 w-auto object-contain rounded border border-zinc-200 dark:border-zinc-600"
                  />
                )}
                <div className="flex gap-2 items-center">
                  <label className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-brand-50 dark:bg-brand-900/20 px-3 py-2 text-sm font-medium text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/40 cursor-pointer transition">
                    <span>Choose file</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const r = new FileReader();
                        r.onload = () => {
                          const s = r.result as string;
                          const b = s.includes(",") ? s.split(",")[1] : s;
                          if (b) update("companyLogoBase64", b);
                        };
                        r.readAsDataURL(f);
                      }}
                      className="sr-only"
                    />
                  </label>
                  {draft.companyLogoBase64 && (
                    <button
                      type="button"
                      onClick={() => update("companyLogoBase64", "")}
                      className="text-sm text-red-600 dark:text-red-400 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-zinc-500 mt-1">PNG or JPEG. Shown on PDF header.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">Company email</label>
              <input
                type="email"
                value={draft.companyEmail}
                onChange={(e) => update("companyEmail", e.target.value)}
                placeholder="billing@company.com"
                className={inputClass}
              />
              <p className="text-xs text-zinc-500 mt-1">Optional. For future email features.</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4">PDF Format</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
            Select a format. Preview shows how your invoice will look with your company name and logo.
          </p>
          <FormatPreview
            selectedFormat={draft.pdfFormat}
            onSelect={(id) => update("pdfFormat", id)}
            companyName={draft.companyName}
            hasLogo={!!draft.companyLogoBase64}
          />
          {draft.pdfFormat === "modern" && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Accent color (Modern format)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={draft.accentColor}
                  onChange={(e) => update("accentColor", e.target.value)}
                  className="h-10 w-14 rounded-lg border border-zinc-300 dark:border-zinc-600 cursor-pointer bg-white dark:bg-zinc-800"
                  title="Pick accent color"
                />
                <input
                  type="text"
                  value={draft.accentColor}
                  onChange={(e) => update("accentColor", e.target.value)}
                  className={`${inputClass} flex-1 max-w-[8rem] font-mono text-sm`}
                  placeholder="#095538"
                />
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Used for header, footer, and separator in Modern format.
              </p>
            </div>
          )}
          <div className="mt-4 space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.removeWatermark}
                onChange={(e) => update("removeWatermark", e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-600 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm text-zinc-700 dark:text-zinc-300">Remove watermark</span>
            </label>
            <p className="text-xs text-zinc-500">
              By default, &quot;QuickBill&quot; watermark is shown on PDFs. Enable to remove it.
            </p>
          </div>
        </section>

        <div className="flex gap-4 items-center">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 text-white font-medium py-2.5 px-6 transition"
          >
            {saved ? "Saved!" : "Save settings"}
          </button>
          <Link
            href="/"
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium"
          >
            Back to Invoice
          </Link>
        </div>
      </main>
    </div>
  );
}
