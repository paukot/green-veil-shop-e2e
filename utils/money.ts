const euroFormat = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

/** Reads the first euro amount in a string: "from €1,043.47 was €1,100.00" -> 1043.47 */
export function parseEuro(text: string): number {
  const match = text.match(/€\s?([\d,]+(?:\.\d+)?)/);
  if (!match) throw new Error(`No euro amount found in: "${text}"`);
  return Number(match[1].replaceAll(',', ''));
}

/** 1043.47 -> "€1,043.47" */
export function formatEuro(amount: number): string {
  return euroFormat.format(amount);
}

/** Rounds to whole cents so floating-point noise never reaches an assertion. */
export function toCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}
