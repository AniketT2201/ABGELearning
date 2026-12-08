// Small helper functions used in more than one place.

// Financial year runs April to March. Example: Dec 2026 -> "2026-2027", Feb 2027 -> "2026-2027"
export const currentFinancialYear = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  return today.getMonth() + 1 <= 3 ? `${year - 1}-${year}` : `${year}-${year + 1}`;
};

// Moves a financial year string like "2026-2027" forward/backward by some years
const shiftFinancialYear = (years: number): string => {
  const [start, end] = currentFinancialYear().split("-").map(Number);
  return `${start + years}-${end + years}`;
};

export const previousFinancialYear = (): string => shiftFinancialYear(-1);
export const nextFinancialYear = (): string => shiftFinancialYear(1);

// Shows a date as dd.MM.yyyy (empty text when there is no date)
export const formatDate = (value: any): string => {
  if (!value) {
    return "";
  }
  const d = new Date(value);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
};
