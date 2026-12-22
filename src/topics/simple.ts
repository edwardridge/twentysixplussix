// Topics that need only a rate or two. Each returns the rows shown in its table.
// Pounds for Northern Ireland, euro for the Republic. All amounts are for a year.
import { chargeBands } from './tax/types.ts'
import { GBP_PER_EUR } from './tax/compare.ts'

export type RowName =
  | 'childBenefit'
  | 'childBenefitCharge'
  | 'pension'
  | 'partnerPension'
  | 'homeTax'
  | 'bins'
  | 'carTax'
  | 'tvLicence'
  | 'studentFees'

export type Row = { name: RowName; now: number; united: { eur: number; gbp: number } }

const row = (name: RowName, nowGbp: number, unitedEur: number): Row => ({
  name,
  now: Math.round(nowGbp),
  united: { eur: Math.round(unitedEur), gbp: Math.round(unitedEur * GBP_PER_EUR) },
})

export const totalOf = (rows: Row[]) => ({
  now: rows.reduce((sum, { now }) => sum + now, 0),
  united: {
    eur: rows.reduce((sum, { united }) => sum + united.eur, 0),
    gbp: rows.reduce((sum, { united }) => sum + united.gbp, 0),
  },
})

/** `highestPay` is the pay of whichever parent earns more. */
export function childBenefit(children: number, highestPay: number): Row[] {
  const uk = children === 0 ? 0 : 52 * (27.05 + 17.9 * (children - 1))
  // The higher earner pays back 1% for every full £200 over £60,000.
  const percentBack = Math.min(100, Math.max(0, Math.floor((highestPay - 60_000) / 200)))
  const rows = [row('childBenefit', uk, children * 140 * 12)]
  if (uk > 0 && percentBack > 0) rows.push(row('childBenefitCharge', (-uk * percentBack) / 100, 0))
  return rows
}

/** `years` holds the years of contributions for each person. */
export function statePension(years: number[]): Row[] {
  const share = (paid: number, full: number) => (paid < 10 ? 0 : Math.min(1, paid / full))
  return years.map((paid, index) =>
    row(
      index === 0 ? 'pension' : 'partnerPension',
      52 * 241.3 * share(paid, 35),
      52 * 309.3 * share(paid, 40),
    ),
  )
}

const LOWEST_PROPERTY_BANDS = [
  { upTo: 240_000, charge: 95 },
  { upTo: 315_000, charge: 235 },
  { upTo: 420_000, charge: 333 },
]

/** Local Property Tax, 2026 to 2030, before any change made by the council. */
export function localPropertyTax(value: number): number {
  const band = LOWEST_PROPERTY_BANDS.find(({ upTo }) => value <= upTo)
  if (band) return band.charge
  // Above €420,000, bands are €105,000 wide and charged on their midpoint.
  // Above €2.1 million, the charge is on the actual value.
  const taxed = value > 2_100_000 ? value : (Math.ceil(value / 105_000) - 0.5) * 105_000
  return Math.floor(
    chargeBands(taxed, [
      { upTo: 1_260_000, rate: 0.000906 },
      { upTo: 2_100_000, rate: 0.0025 },
      { upTo: Infinity, rate: 0.003 },
    ]) + 0.01,
  )
}

export const property = (ratesBill: number, homeValueGbp: number): Row[] => [
  row('homeTax', ratesBill, localPropertyTax(homeValueGbp / GBP_PER_EUR)),
  row('bins', 0, 350),
]

/** When the car was first registered: July 2008 on, April 2017 on, or January 2021 on. */
export type CarAge = '2008' | '2017' | '2021'
type CarBand = [upTo: number, charge: number]

const UK_BEFORE_APRIL_2017: CarBand[] = [
  [110, 20], [120, 35], [130, 170], [140, 200], [150, 225], [165, 275],
  [175, 325], [185, 360], [200, 410], [225, 445], [255, 760], [Infinity, 790],
]
const UK_STANDARD_RATE = 200

const IRELAND_BEFORE_2021: CarBand[] = [
  [0, 120], [80, 170], [100, 180], [110, 190], [120, 200], [130, 270],
  [140, 280], [155, 400], [170, 600], [190, 790], [225, 1_250], [Infinity, 2_400],
]
const IRELAND_FROM_2021: CarBand[] = [
  [0, 120], [50, 140], [80, 150], [90, 160], [100, 170], [110, 180], [120, 190], [130, 200],
  [140, 210], [150, 270], [160, 280], [170, 420], [190, 600], [200, 790], [225, 1_250],
  [Infinity, 2_400],
]

const bandCharge = (bands: CarBand[], co2: number) => bands.find(([upTo]) => co2 <= upTo)![1]

export const carTax = (age: CarAge, co2: number): Row[] => [
  row(
    'carTax',
    age === '2008' ? bandCharge(UK_BEFORE_APRIL_2017, co2) : UK_STANDARD_RATE,
    bandCharge(age === '2021' ? IRELAND_FROM_2021 : IRELAND_BEFORE_2021, co2),
  ),
]

export const tvLicence = (): Row[] => [row('tvLicence', 180, 160)]

export const studentFees = (students: number): Row[] => [
  row('studentFees', students * 4_985, students * 2_350),
]
