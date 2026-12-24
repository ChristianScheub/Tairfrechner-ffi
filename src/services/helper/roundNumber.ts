/** Rounds a euro amount to full cents */
export const roundCents = (value: number): number =>
  Math.round((value + Math.sign(value) * 1e-9) * 100) / 100;
