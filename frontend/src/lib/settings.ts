/** Shared settings logic - single source of truth for localStorage key and structure */

export const SETTINGS_KEY = "quickbill-settings";

export interface StoredSettings {
  countryCode?: string;
  currency?: string;
  companyName?: string;
  companyEmail?: string;
  removeWatermark?: boolean;
  pdfFormat?: string;
  companyLogoBase64?: string;
  /** Modern format only: accent color hex (e.g. "#095538") */
  accentColor?: string;
}

export function loadStoredSettings(): StoredSettings | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      countryCode: typeof parsed.countryCode === "string" ? parsed.countryCode : undefined,
      currency: typeof parsed.currency === "string" ? parsed.currency : undefined,
      companyName: typeof parsed.companyName === "string" ? parsed.companyName : undefined,
      companyEmail: typeof parsed.companyEmail === "string" ? parsed.companyEmail : undefined,
      removeWatermark: parsed.removeWatermark === true,
      pdfFormat: typeof parsed.pdfFormat === "string" ? parsed.pdfFormat : undefined,
      companyLogoBase64: typeof parsed.companyLogoBase64 === "string" ? parsed.companyLogoBase64 : undefined,
      accentColor: typeof parsed.accentColor === "string" ? parsed.accentColor : undefined,
    };
  } catch {
    return null;
  }
}

export function saveStoredSettings(s: StoredSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}
