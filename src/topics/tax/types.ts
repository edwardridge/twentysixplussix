export type Household =
  | { kind: 'single'; pay: number }
  | { kind: 'couple'; married: boolean; pay: number; partnerPay: number }

/** Charge up to `upTo` at `rate`. Bands run in order, each starting where the last ended. */
export type Band = { upTo: number; rate: number }

export function chargeBands(amount: number, bands: Band[]): number {
  let from = 0
  let total = 0
  for (const { upTo, rate } of bands) {
    total += Math.max(0, Math.min(amount, upTo) - from) * rate
    from = upTo
  }
  return total
}
