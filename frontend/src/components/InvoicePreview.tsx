"use client";

import type { GenerateInvoiceResponse } from "@/types";

interface InvoicePreviewProps {
  result: GenerateInvoiceResponse | null;
  loading: boolean;
  copied?: boolean;
  onDownloadPdf: () => void;
  onCopyWhatsApp: () => void;
}

export function InvoicePreview({ result, loading, copied = false, onDownloadPdf, onCopyWhatsApp }: InvoicePreviewProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-8 shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-zinc-200 dark:bg-zinc-700 rounded w-1/3" />
          <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-full" />
          <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-2/3" />
          <div className="h-24 bg-zinc-200 dark:bg-zinc-700 rounded w-full mt-6" />
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-8 shadow-sm">
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Your PDF and WhatsApp summary will appear here after you generate an invoice.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
        Invoice #{result.invoiceNumber}
      </h3>
      <div className="space-y-4">
        <button
          type="button"
          onClick={onDownloadPdf}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 text-white font-medium py-3 px-4 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download PDF
        </button>
        <button
          type="button"
          onClick={onCopyWhatsApp}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium py-3 px-4 transition disabled:opacity-70"
          disabled={copied}
        >
          <span className="text-lg">WhatsApp</span>
          {copied ? "Copied!" : "Copy summary"}
        </button>
      </div>
      <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-700">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">WhatsApp summary</p>
        <pre className="text-xs text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap font-sans bg-zinc-50 dark:bg-zinc-800 rounded-lg p-3 max-h-48 overflow-auto">
          {result.whatsappSummary}
        </pre>
      </div>
    </div>
  );
}
