/** PDF StandardFonts only support WinAnsi — transliterate Turkish + lira sign. */
const replacements: ReadonlyArray<[string, string]> = [
  ["\u00E7", "c"],
  ["\u00C7", "C"],
  ["\u011F", "g"],
  ["\u011E", "G"],
  ["\u0131", "i"],
  ["\u0130", "I"],
  ["\u00F6", "o"],
  ["\u00D6", "O"],
  ["\u015F", "s"],
  ["\u015E", "S"],
  ["\u00FC", "u"],
  ["\u00DC", "U"],
  ["\u20BA", "TL"],
];

export function pdfSafeText(text: string): string {
  let result = text;
  for (const [from, to] of replacements) {
    result = result.split(from).join(to);
  }
  return result;
}
