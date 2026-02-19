"use client";

import { useState, useCallback, useRef } from "react";
import { CURRENCIES, PHONE_RULES } from "@/lib/currencies";
import type { InvoicePayload, InvoiceItem } from "@/types";

export interface FormData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: InvoiceItem[];
  currency: string;
  countryCode: string;
  dueDate: string;
  notes: string;
}

interface InvoiceFormProps {
  formData: FormData;
  onFormChange: (data: FormData | ((prev: FormData) => FormData)) => void;
  onSubmit: (payload: InvoicePayload) => void;
  disabled?: boolean;
}

const defaultItem: InvoiceItem = {
  description: "",
  quantity: 1,
  rate: 0,
  amount: 0,
};

function validatePhone(phone: string, countryCode: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 0) return null;
  const rule = PHONE_RULES[countryCode];
  if (!rule) return null;
  if (digits.length < rule.min || digits.length > rule.max) return `Phone must be ${rule.min}-${rule.max} digits`;
  if (rule.pattern && !rule.pattern.test(phone.replace(/\s/g, ""))) {
    if (countryCode === "PK") return "Pakistan: use format 03XXXXXXXXX (11 digits)";
    return "Invalid phone format for this country";
  }
  return null;
}

export function InvoiceForm({ formData, onFormChange, onSubmit, disabled }: InvoiceFormProps) {
  const { customerName, customerEmail, customerPhone, items, currency, countryCode, dueDate, notes } = formData;
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const setField = useCallback(
    (field: keyof FormData, value: string | InvoiceItem[]) => {
      onFormChange((prev) => ({ ...prev, [field]: value }));
    },
    [onFormChange]
  );

  const updateItem = useCallback(
    (index: number, field: keyof InvoiceItem, value: string | number) => {
      onFormChange((prev) => {
        const next = [...prev.items];
        next[index] = { ...next[index], [field]: value };
        if (field === "quantity" || field === "rate") {
          next[index].amount = next[index].quantity * next[index].rate;
        }
        return { ...prev, items: next };
      });
    },
    [onFormChange]
  );

  const addItem = useCallback(() => {
    onFormChange((prev) => ({ ...prev, items: [...prev.items, { ...defaultItem }] }));
  }, [onFormChange]);

  const removeItem = useCallback(
    (index: number) => {
      if (formData.items.length <= 1) return;
      onFormChange((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
    },
    [onFormChange, formData.items.length]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const err = validatePhone(customerPhone, countryCode);
      if (err) {
        setPhoneError(err);
        return;
      }
      setPhoneError(null);
      const payload: InvoicePayload = {
        customerName: customerName.trim(),
        items: items.map((i) => ({
          description: i.description.trim() || "Item",
          quantity: i.quantity,
          rate: i.rate,
          amount: i.quantity * i.rate,
        })),
        currency,
        dueDate: dueDate || undefined,
        notes: notes.trim() || undefined,
      };
      if (customerEmail.trim()) payload.customerEmail = customerEmail.trim();
      if (customerPhone.trim()) payload.customerPhone = customerPhone.trim();
      onSubmit(payload);
    },
    [customerName, customerEmail, customerPhone, items, currency, dueDate, notes, countryCode, onSubmit]
  );

  const inputClass =
    "w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Bill to</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              Customer name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setField("customerName", e.target.value)}
              placeholder="Acme Inc."
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Email
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setField("customerEmail", e.target.value)}
                placeholder="billing@acme.com"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Phone
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={customerPhone}
                maxLength={PHONE_RULES[countryCode]?.max ?? 15}
                onChange={(e) => {
                  setField("customerPhone", e.target.value);
                  setPhoneError(null);
                }}
                placeholder={countryCode === "PK" ? "03XXXXXXXXX" : "+1 234 567 8900"}
                className={`${inputClass} ${phoneError ? "border-red-500" : ""}`}
              />
              {phoneError && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{phoneError}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Line items</h3>
          <button
            type="button"
            onClick={addItem}
            className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline"
          >
            + Add item
          </button>
        </div>
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-12 gap-2 items-start p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50"
            >
              <div className="col-span-12 sm:col-span-5">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(index, "description", e.target.value)}
                  placeholder="Description"
                  className={inputClass}
                />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  type="number"
                  min={1}
                  value={item.quantity || ""}
                  onChange={(e) => updateItem(index, "quantity", Number(e.target.value) || 0)}
                  placeholder="Qty"
                  className={inputClass}
                />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.rate || ""}
                  onChange={(e) => updateItem(index, "rate", Number(e.target.value) || 0)}
                  placeholder="Rate"
                  className={inputClass}
                />
              </div>
              <div className="col-span-3 sm:col-span-2 flex items-center h-10 text-zinc-600 dark:text-zinc-400 text-sm">
                {CURRENCIES.find((c) => c.code === currency)?.symbol ?? currency}{" "}
                {(item.quantity * item.rate).toLocaleString()}
              </div>
              <div className="col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  disabled={items.length <= 1}
                  className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-40"
                  aria-label="Remove item"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setField("currency", e.target.value)}
              className={inputClass}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) - {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              Due date
            </label>
            <div
              role="button"
              tabIndex={0}
              onClick={() => dateInputRef.current?.showPicker?.()}
              onKeyDown={(e) => e.key === "Enter" && dateInputRef.current?.showPicker?.()}
              className="flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-500 focus-within:ring-2 focus-within:ring-brand-500/50 focus-within:border-brand-500"
            >
              <svg className="w-5 h-5 text-zinc-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <input
                ref={dateInputRef}
                type="date"
                value={dueDate}
                onChange={(e) => setField("dueDate", e.target.value)}
                className="flex-1 bg-transparent border-none outline-none text-zinc-900 dark:text-zinc-100 cursor-pointer min-w-0"
              />
            </div>
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
            Notes
          </label>
            <textarea
              value={notes}
              onChange={(e) => setField("notes", e.target.value)}
            placeholder="Payment terms, bank details..."
            rows={2}
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 text-white font-semibold py-3 px-4 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {disabled ? "Generating…" : "Generate invoice"}
      </button>
    </form>
  );
}
