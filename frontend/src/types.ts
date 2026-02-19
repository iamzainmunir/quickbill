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
  companyName?: string;
  companyLogoBase64?: string;
  removeWatermark?: boolean;
  pdfFormat?: string;
  /** Modern format only: accent color hex (e.g. "#095538") */
  accentColor?: string;
}

export interface GenerateInvoiceResponse {
  pdfBase64: string;
  whatsappSummary: string;
  invoiceNumber: string;
}
