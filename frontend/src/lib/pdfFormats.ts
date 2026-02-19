/** Per-format: which header elements to show (must match backend FORMAT_HEADER) */
export const FORMAT_HEADER_CONFIG: Record<string, { logo: boolean; companyName: boolean }> = {
  classic: { logo: true, companyName: true },
  minimal: { logo: false, companyName: false },
  modern: { logo: true, companyName: true },
  professional: { logo: true, companyName: false },
  elegant: { logo: false, companyName: true },
};

export const PDF_FORMATS = [
  { id: "classic", name: "Classic", desc: "Logo + company name, professional header" },
  { id: "minimal", name: "Minimal", desc: "Clean, no logo or name" },
  { id: "modern", name: "Modern", desc: "Logo + company name, accent bar" },
  { id: "professional", name: "Professional", desc: "Logo only, corporate style" },
  { id: "elegant", name: "Elegant", desc: "Company name only, refined layout" },
] as const;
