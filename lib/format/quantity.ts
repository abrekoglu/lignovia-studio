/** SSR-safe quantity display (no locale-dependent formatting). */
export function formatQuantity(quantity: number): string {
  if (Number.isInteger(quantity)) {
    return String(quantity);
  }

  const trimmed = quantity
    .toFixed(3)
    .replace(/\.?0+$/, "")
    .replace(".", ",");

  return trimmed;
}
