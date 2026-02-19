"use client";

import { PDF_FORMATS, FORMAT_HEADER_CONFIG } from "@/lib/pdfFormats";

interface FormatPreviewProps {
  selectedFormat: string;
  onSelect: (id: string) => void;
  companyName: string;
  hasLogo: boolean;
}

const PREVIEW_STYLES: Record<string, React.CSSProperties> = {
  classic: {
    background: "linear-gradient(180deg, #fafafa 0%, #fff 30%)",
    borderTop: "3px solid #16a34a",
    position: "relative",
  },
  minimal: {
    background: "#fff",
    borderLeft: "2px solid #e4e4e7",
  },
  modern: {
    background: "#fff",
    borderLeft: "4px solid #16a34a",
  },
  professional: {
    background: "#fff",
    borderBottom: "3px solid #27272a",
  },
  elegant: {
    background: "#fff",
    borderBottom: "2px solid #e4e4e7",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
  },
};

export function FormatPreview({ selectedFormat, onSelect, companyName, hasLogo }: FormatPreviewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {PDF_FORMATS.map((f) => {
        const isSelected = selectedFormat === f.id;
        const style = PREVIEW_STYLES[f.id] ?? {};
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onSelect(f.id)}
            className={`text-left rounded-xl border-2 overflow-hidden transition-all ${
              isSelected
                ? "border-brand-500 ring-2 ring-brand-500/30"
                : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
            }`}
          >
            <div
              className="h-24 p-3 flex flex-col justify-end"
              style={{ ...style }}
            >
              <div className="flex items-center gap-2">
                {FORMAT_HEADER_CONFIG[f.id]?.logo && hasLogo && (
                  <div className="w-6 h-6 rounded bg-brand-100 dark:bg-brand-900/50 flex-shrink-0" />
                )}
                {FORMAT_HEADER_CONFIG[f.id]?.companyName && (
                  <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200 truncate">
                    {companyName || "QuickBill"}
                  </span>
                )}
                {!FORMAT_HEADER_CONFIG[f.id]?.logo && !FORMAT_HEADER_CONFIG[f.id]?.companyName && (
                  <span className="text-xs text-zinc-400">Invoice only</span>
                )}
              </div>
              <span className="text-xs text-zinc-500 mt-0.5">INV-001</span>
              <div className="text-[10px] text-zinc-400 mt-1">
                Description · Qty · Rate · Amount
              </div>
            </div>
            <div className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-700">
              <span className="font-medium text-sm text-zinc-800 dark:text-zinc-200">{f.name}</span>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{f.desc}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
