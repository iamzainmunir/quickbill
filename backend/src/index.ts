import express from "express";
import cors from "cors";
import { generateInvoicePdf, createWhatsAppSummary } from "./pdf";
import type { InvoicePayload } from "./types";

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

function validatePayload(body: unknown): body is InvoicePayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (typeof b.customerName !== "string" || !b.customerName.trim()) return false;
  if (!Array.isArray(b.items) || b.items.length === 0) return false;
  for (const item of b.items) {
    if (typeof item !== "object" || item === null) return false;
    const i = item as Record<string, unknown>;
    if (typeof i.description !== "string" || typeof i.quantity !== "number" || typeof i.rate !== "number" || typeof i.amount !== "number")
      return false;
  }
  return true;
}

app.post("/api/generate-invoice", async (req, res) => {
  if (!validatePayload(req.body)) {
    return res.status(400).json({
      error: "Invalid payload. Required: customerName (string), items (array of { description, quantity, rate, amount })",
    });
  }
  const payload = req.body as InvoicePayload;
  try {
    const [pdfBuffer, whatsappSummary] = await Promise.all([
      generateInvoicePdf(payload),
      Promise.resolve(createWhatsAppSummary(payload)),
    ]);
    const invoiceNumber = payload.invoiceNumber ?? `INV-${Date.now()}`;
    return res.json({
      pdfBase64: pdfBuffer.toString("base64"),
      whatsappSummary,
      invoiceNumber,
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return res.status(500).json({ error: "Failed to generate invoice" });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "quickbill-api" });
});

export { app };
export default app;

if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`QuickBill API running on http://localhost:${PORT}`);
  });
}
