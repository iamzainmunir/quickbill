import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import type { InvoicePayload } from "./types.js";

const MARGIN = 50;
const PAGE_WIDTH = 595;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const HEADER_LOGO_MAX_WIDTH = 56;
const HEADER_LOGO_MAX_HEIGHT = 28;
const HEADER_SEPARATOR_Y_OFFSET = 10;

export function createWhatsAppSummary(payload: InvoicePayload): string {
  const { customerName, items, currency = "INR", dueDate } = payload;
  const total = items.reduce((sum, i) => sum + i.amount, 0);
  const lines = [
    `Invoice for ${customerName}`,
    "",
    ...items.map((i) => `• ${i.description}: ${formatMoney(i.amount, currency)}`),
    "",
    `Total: ${formatMoney(total, currency)}`,
  ];
  if (dueDate) lines.push(`Due: ${dueDate}`);
  return lines.join("\n");
}

/** PDF-safe: uses ASCII only (pdf-lib StandardFonts = WinAnsi, no ₹ etc.) */
function formatMoneyPdf(amount: number, currency: string): string {
  const n = amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const symbols: Record<string, string> = {
    INR: "Rs.",
    USD: "$",
    PKR: "Rs.",
    AED: "AED",
    GBP: "GBP",
    EUR: "EUR",
    SAR: "SAR",
    AUD: "AUD",
    CAD: "CAD",
    SGD: "SGD",
    MYR: "MYR",
    BDT: "BDT",
    LKR: "LKR",
    EGP: "EGP",
  };
  return `${symbols[currency] ?? currency} ${n}`;
}

/** Strip non-ASCII chars for pdf-lib WinAnsi encoding */
function sanitizeForPdf(text: string): string {
  // Match non-ASCII (code points > 127); avoid \x00-\x1F to satisfy no-control-chars rule
  return text.replace(/[^\u0020-\u007E]/g, (c) => {
    const map: Record<string, string> = { "₹": "Rs.", "€": "EUR", "£": "GBP" };
    return map[c] ?? "";
  });
}

function formatMoney(amount: number, currency: string): string {
  const n = amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const symbols: Record<string, string> = {
    INR: "Rs.",
    USD: "$",
    PKR: "Rs.",
    AED: "AED",
    GBP: "GBP",
    EUR: "EUR",
    SAR: "SAR",
    AUD: "AUD",
    CAD: "CAD",
    SGD: "SGD",
    MYR: "MYR",
    BDT: "BDT",
    LKR: "LKR",
    EGP: "EGP",
  };
  return `${symbols[currency] ?? currency} ${n}`;
}

const MODERN_DEFAULT_TEAL = { r: 0.09, g: 0.55, b: 0.38 };
const MODERN_ACCENT_OPACITY = 0.82;

/** Parse hex color to 0–1 RGB; returns default teal if invalid. */
function parseAccentColor(hex: string | undefined): { r: number; g: number; b: number } {
  if (!hex || typeof hex !== "string") return MODERN_DEFAULT_TEAL;
  const m = hex.replace(/^#/, "").match(/^([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/);
  if (!m) return MODERN_DEFAULT_TEAL;
  return {
    r: parseInt(m[1], 16) / 255,
    g: parseInt(m[2], 16) / 255,
    b: parseInt(m[3], 16) / 255,
  };
}

/** Per-format: which header elements to show */
const FORMAT_HEADER: Record<string, { logo: boolean; companyName: boolean }> = {
  classic: { logo: true, companyName: true },
  minimal: { logo: false, companyName: false },
  modern: { logo: true, companyName: true },
  professional: { logo: true, companyName: false },
  elegant: { logo: false, companyName: true },
};

const WATERMARK_SIZE = 52;

function drawWatermark(page: import("pdf-lib").PDFPage, font: import("pdf-lib").PDFFont) {
  const { width, height } = page.getSize();
  const text = "QuickBill";
  const textWidth = font.widthOfTextAtSize(text, WATERMARK_SIZE);
  page.drawText(text, {
    x: width / 2 - textWidth / 2,
    y: height / 2 - WATERMARK_SIZE / 2,
    size: WATERMARK_SIZE,
    font,
    color: rgb(0.88, 0.88, 0.88),
    rotate: degrees(45),
  });
}

export async function generateInvoicePdf(payload: InvoicePayload): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSize = 10;
  const lineHeight = 14;
  const {
    customerName,
    customerEmail,
    customerPhone,
    items,
    currency = "INR",
    dueDate,
    notes,
    invoiceNumber,
    companyName,
    companyLogoBase64,
    removeWatermark = false,
    pdfFormat = "classic",
    accentColor,
  } = payload;
  const total = items.reduce((sum, i) => sum + i.amount, 0);
  const modernAccent = parseAccentColor(accentColor);
  const modernAccentRgb = rgb(modernAccent.r, modernAccent.g, modernAccent.b);

  let page = doc.addPage([PAGE_WIDTH, 842]);

  const isModern = pdfFormat === "modern";
  let y = isModern ? 798 : 750;
  const invNum = invoiceNumber || `INV-${Date.now()}`;
  const invNumText = `Invoice #${invNum}`;
  const invNumWidth = font.widthOfTextAtSize(invNumText, fontSize);

  const headerConfig = FORMAT_HEADER[pdfFormat] ?? FORMAT_HEADER.classic;
  const showLogo = headerConfig.logo && !!companyLogoBase64;
  const showCompanyName = headerConfig.companyName;

  // Letterhead-style header: logo left, company name to the right and vertically centered with logo (classic/modern), invoice number right
  async function drawLetterheadHeader(): Promise<number> {
    const headerY = y;
    let leftContentX = MARGIN;
    const isClassicOrModern = pdfFormat === "classic" || pdfFormat === "modern";

    if (isModern) {
      page.drawRectangle({
        x: 0,
        y: 818,
        width: PAGE_WIDTH,
        height: 24,
        color: modernAccentRgb,
        opacity: MODERN_ACCENT_OPACITY,
      });
      page.drawRectangle({
        x: 0,
        y: 0,
        width: 6,
        height: 842,
        color: modernAccentRgb,
        opacity: MODERN_ACCENT_OPACITY,
      });
      leftContentX = MARGIN + 14;
    }
    if (!removeWatermark && pdfFormat !== "minimal") drawWatermark(page, fontBold);

    let logoHeight = 0;
    let logoRightX = leftContentX;
    if (showLogo && companyLogoBase64) {
      try {
        const imgBytes = Buffer.from(companyLogoBase64, "base64");
        const isPng = imgBytes[0] === 0x89 && imgBytes[1] === 0x50;
        const img = isPng ? await doc.embedPng(imgBytes) : await doc.embedJpg(imgBytes);
        const scale = Math.min(HEADER_LOGO_MAX_WIDTH / img.width, HEADER_LOGO_MAX_HEIGHT / img.height, 1);
        const w = img.width * scale;
        const h = img.height * scale;
        logoHeight = h;
        page.drawImage(img, { x: leftContentX, y: headerY - h, width: w, height: h });
        logoRightX = leftContentX + w + 12;
      } catch {
        /* ignore */
      }
    }

    const companyX = logoRightX;
    let titleSize = pdfFormat === "modern" ? 18 : 22;
    const maxCompanyWidth = PAGE_WIDTH - MARGIN - invNumWidth - companyX - 20;
    if (showCompanyName) {
      const headerTitle = sanitizeForPdf(companyName || "QuickBill");
      let titleWidth = fontBold.widthOfTextAtSize(headerTitle, titleSize);
      while (titleWidth > maxCompanyWidth && titleSize > 10) {
        titleSize -= 2;
        titleWidth = fontBold.widthOfTextAtSize(headerTitle, titleSize);
      }
      const companyNameY =
        isClassicOrModern && logoHeight > 0
          ? headerY - logoHeight / 2 - titleSize * 0.36
          : headerY - (isModern ? 4 : 0);
      page.drawText(headerTitle, {
        x: companyX,
        y: companyNameY,
        size: titleSize,
        font: fontBold,
        color: rgb(0.1, 0.1, 0.1),
      });
    }

    const invNumY = isClassicOrModern && logoHeight > 0 ? headerY - logoHeight / 2 - fontSize * 0.36 : headerY - (isModern ? 4 : 0);
    page.drawText(invNumText, {
      x: PAGE_WIDTH - MARGIN - invNumWidth,
      y: invNumY,
      size: fontSize,
      font,
      color: pdfFormat === "minimal" ? rgb(0.5, 0.5, 0.5) : rgb(0.35, 0.35, 0.35),
    });

    const headerBottom = headerY - (showLogo ? Math.max(HEADER_LOGO_MAX_HEIGHT, logoHeight) : lineHeight) - 4;
    let newY = headerBottom - HEADER_SEPARATOR_Y_OFFSET;

    const lineY = newY + 6;
    page.drawLine({
      start: { x: isModern ? 0 : MARGIN, y: lineY },
      end: { x: PAGE_WIDTH, y: lineY },
      thickness: isModern ? 1.2 : 0.8,
      color: isModern ? modernAccentRgb : rgb(0.75, 0.75, 0.75),
      opacity: isModern ? MODERN_ACCENT_OPACITY : undefined,
    });
    newY -= 14;

    return newY;
  }

  if (pdfFormat === "minimal") {
    page.drawText(invNumText, {
      x: PAGE_WIDTH - MARGIN - invNumWidth,
      y,
      size: 10,
      font,
      color: rgb(0.5, 0.5, 0.5),
    });
    y -= lineHeight;
    page.drawLine({
      start: { x: MARGIN, y: y - 6 },
      end: { x: PAGE_WIDTH - MARGIN, y: y - 6 },
      thickness: 0.5,
      color: rgb(0.85, 0.85, 0.85),
    });
    y -= 20;
  } else {
    y = await drawLetterheadHeader();
    if (pdfFormat === "elegant") {
      page.drawRectangle({ x: 0, y: 0, width: PAGE_WIDTH, height: 12, color: rgb(0.9, 0.9, 0.9) });
    }
  }

  // Bill to
  page.drawText("Bill to", { x: MARGIN, y, size: fontSize, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  y -= lineHeight;
  page.drawText(sanitizeForPdf(customerName), { x: MARGIN, y, size: fontSize, font, color: rgb(0.15, 0.15, 0.15) });
  y -= lineHeight;
  if (customerEmail) {
    page.drawText(sanitizeForPdf(customerEmail), { x: MARGIN, y, size: fontSize - 1, font, color: rgb(0.4, 0.4, 0.4) });
    y -= lineHeight;
  }
  if (customerPhone) {
    page.drawText(sanitizeForPdf(customerPhone), { x: MARGIN, y, size: fontSize - 1, font, color: rgb(0.4, 0.4, 0.4) });
    y -= lineHeight;
  }
  y -= lineHeight;

  if (dueDate) {
    page.drawText(`Due date: ${dueDate}`, { x: MARGIN, y, size: fontSize, font, color: rgb(0.3, 0.3, 0.3) });
    y -= lineHeight;
  }
  y -= 8;

  // Table header
  const colDesc = MARGIN;
  const colQty = colDesc + CONTENT_WIDTH * 0.4;
  const colRate = colDesc + CONTENT_WIDTH * 0.65;
  const colAmount = colDesc + CONTENT_WIDTH * 0.85;
  page.drawText("Description", { x: colDesc, y, size: fontSize, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText("Qty", { x: colQty, y, size: fontSize, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText("Rate", { x: colRate, y, size: fontSize, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText("Amount", { x: colAmount, y, size: fontSize, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  y -= lineHeight + 4;

  for (const item of items) {
    if (y < 120) {
      page = doc.addPage([PAGE_WIDTH, 842]);
      if (!removeWatermark) drawWatermark(page, fontBold);
      y = 800;
    }
    page.drawText(sanitizeForPdf(item.description).slice(0, 40), { x: colDesc, y, size: fontSize, font, color: rgb(0.15, 0.15, 0.15) });
    page.drawText(String(item.quantity), { x: colQty, y, size: fontSize, font, color: rgb(0.15, 0.15, 0.15) });
    page.drawText(formatMoneyPdf(item.rate, currency), { x: colRate, y, size: fontSize, font, color: rgb(0.15, 0.15, 0.15) });
    page.drawText(formatMoneyPdf(item.amount, currency), { x: colAmount, y, size: fontSize, font, color: rgb(0.15, 0.15, 0.15) });
    y -= lineHeight;
  }

  y -= 8;
  page.drawText(`Total: ${formatMoneyPdf(total, currency)}`, { x: colRate, y, size: fontSize + 2, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  y -= lineHeight * 2;

  if (notes) {
    const safeNotes = sanitizeForPdf(notes);
    page.drawText("Notes: " + safeNotes.slice(0, 200), { x: MARGIN, y, size: fontSize - 1, font, color: rgb(0.4, 0.4, 0.4) });
  }

  if (pdfFormat === "modern") {
    const firstPage = doc.getPages()[0];
    firstPage.drawRectangle({
      x: 0,
      y: 0,
      width: PAGE_WIDTH,
      height: 28,
      color: modernAccentRgb,
      opacity: MODERN_ACCENT_OPACITY,
    });
    const footerText = "Thank you for your business";
    const footerW = font.widthOfTextAtSize(footerText, 9);
    firstPage.drawText(footerText, {
      x: PAGE_WIDTH / 2 - footerW / 2,
      y: 10,
      size: 9,
      font,
      color: rgb(1, 1, 1),
    });
  }

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}
