const turkishMap: Record<string, string> = {
  ç: "c",
  Ç: "C",
  ğ: "g",
  Ğ: "G",
  ı: "i",
  İ: "I",
  ö: "o",
  Ö: "O",
  ş: "s",
  Ş: "S",
  ü: "u",
  Ü: "U",
  "\u20BA": "TL",
};

export function pdfSafeText(text: string): string {
  return text.replace(/[çÇğĞıİöÖşŞüÜ\u20BA]/g, (char) => turkishMap[char] ?? char);
}
