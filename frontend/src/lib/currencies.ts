/** Phone validation by country: { digits, pattern } */
export const PHONE_RULES: Record<string, { min: number; max: number; pattern?: RegExp }> = {
  PK: { min: 11, max: 11, pattern: /^03\d{9}$/ }, // Pakistan: 03XXXXXXXXX (11 digits)
  IN: { min: 10, max: 10, pattern: /^[6-9]\d{9}$/ },
  US: { min: 10, max: 15 },
  AE: { min: 9, max: 15 },
  SA: { min: 9, max: 15 },
  GB: { min: 10, max: 15 },
  DE: { min: 10, max: 15 },
  FR: { min: 10, max: 15 },
  AU: { min: 9, max: 15 },
  CA: { min: 10, max: 15 },
  SG: { min: 8, max: 15 },
  MY: { min: 9, max: 15 },
  BD: { min: 10, max: 11 },
  LK: { min: 9, max: 15 },
  EG: { min: 10, max: 15 },
};

/** Country → default currency. User can override in settings. */
export const COUNTRY_CURRENCY: Record<string, string> = {
  IN: "INR",
  US: "USD",
  PK: "PKR",
  AE: "AED",
  SA: "SAR",
  GB: "GBP",
  DE: "EUR",
  FR: "EUR",
  AU: "AUD",
  CA: "CAD",
  SG: "SGD",
  MY: "MYR",
  BD: "BDT",
  LK: "LKR",
  EG: "EGP",
};

export const CURRENCIES: { code: string; symbol: string; name: string }[] = [
  { code: "INR", symbol: "Rs.", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "PKR", symbol: "Rs.", name: "Pakistani Rupee" },
  { code: "AED", symbol: "AED", name: "UAE Dirham" },
  { code: "SAR", symbol: "SAR", name: "Saudi Riyal" },
  { code: "GBP", symbol: "GBP", name: "British Pound" },
  { code: "EUR", symbol: "EUR", name: "Euro" },
  { code: "AUD", symbol: "AUD", name: "Australian Dollar" },
  { code: "CAD", symbol: "CAD", name: "Canadian Dollar" },
  { code: "SGD", symbol: "SGD", name: "Singapore Dollar" },
  { code: "MYR", symbol: "MYR", name: "Malaysian Ringgit" },
  { code: "BDT", symbol: "BDT", name: "Bangladeshi Taka" },
  { code: "LKR", symbol: "LKR", name: "Sri Lankan Rupee" },
  { code: "EGP", symbol: "EGP", name: "Egyptian Pound" },
];

export const COUNTRIES: { code: string; name: string; currency: string }[] = [
  { code: "PK", name: "Pakistan", currency: "PKR" },
  { code: "IN", name: "India", currency: "INR" },
  { code: "US", name: "United States", currency: "USD" },
  { code: "AE", name: "United Arab Emirates", currency: "AED" },
  { code: "SA", name: "Saudi Arabia", currency: "SAR" },
  { code: "GB", name: "United Kingdom", currency: "GBP" },
  { code: "DE", name: "Germany", currency: "EUR" },
  { code: "FR", name: "France", currency: "EUR" },
  { code: "AU", name: "Australia", currency: "AUD" },
  { code: "CA", name: "Canada", currency: "CAD" },
  { code: "SG", name: "Singapore", currency: "SGD" },
  { code: "MY", name: "Malaysia", currency: "MYR" },
  { code: "BD", name: "Bangladesh", currency: "BDT" },
  { code: "LK", name: "Sri Lanka", currency: "LKR" },
  { code: "EG", name: "Egypt", currency: "EGP" },
];
