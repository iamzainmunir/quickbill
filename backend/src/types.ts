export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoicePayload {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  items: InvoiceItem[];
  currency?: string;
  dueDate?: string;
  notes?: string;
  invoiceNumber?: string;
  /** Company name shown on PDF header */
  companyName?: string;
  /** Base64 logo image (PNG/JPEG) - optional */
  companyLogoBase64?: string;
  /** If true, no watermark is added. Default: false (watermark "QuickBill" shown) */
  removeWatermark?: boolean;
  /** PDF format: classic, minimal, modern. Default: classic */
  pdfFormat?: string;
  /** Modern format only: accent color as hex (e.g. "#095538"). Default: teal. */
  accentColor?: string;
}

export interface GenerateInvoiceResponse {
  pdfBase64: string;
  whatsappSummary: string;
  invoiceNumber: string;
}
