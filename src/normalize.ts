const HOMOGLYPHS: Record<string, string> = {
  A: "А", B: "В", C: "С", E: "Е", H: "Н", K: "К",
  M: "М", O: "О", P: "Р", T: "Т", X: "Х", Y: "У",
};

export function normalizePlate(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/[ABCEHKMOPTXY]/g, (ch) => HOMOGLYPHS[ch] ?? ch);
}