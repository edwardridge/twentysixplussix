// Every word on the site lives here, so it can be read, edited and checked in one place.
// Run `npm run copy` to print it as plain text.
import type { Topic } from './answers.ts'
import type { Headline } from './headline.ts'

/** Wording for one person and for a couple. */
type Both = { single: string; couple: string }
const both = (single: string, couple: string): Both => ({ single, couple })

export const copy = {
  siteName: 'North South Compare',
  back: 'Back',
  continue: 'Continue',

  home: {
    title: 'What would a united Ireland cost you, or save you?',
    intro:
      'Compare what you pay in Northern Ireland now with what you would pay under the Republic of Ireland’s rules.',
    start: 'Start',
    guide: 'This is a guide, not a forecast. If a united Ireland happened, the rules could change.',
    neutral: 'We are not for or against a united Ireland.',
    privacy: 'We don’t store or send your answers. They are gone when you close or refresh the page.',
  },

  topics: {
    title: 'What do you want to compare?',
    hint: 'Choose one or more.',
    tax: 'Tax',
    taxHint: 'Income tax and social insurance taken from your wages',
    health: 'Healthcare',
    healthHint: 'GP visits, prescriptions, A&E and health insurance',
    error: 'Choose at least one topic',
  },

  questions: {
    step: (step: number, total: number) => `Question ${step} of ${total}`,
    covers:
      'This covers employees under 66 whose only income is their wages. It doesn’t cover self-employment, pensions or benefits yet.',
    yes: 'Yes',
    no: 'No',
    submit: 'See the comparison',

    household: 'Who is this for?',
    single: 'Just me',
    couple: 'Me and my partner',
    married: 'Are you married or in a civil partnership?',
    marriedHint: 'It affects your tax in both places.',
    pay: 'What are you paid a year, before tax?',
    payHintHealth: 'People on lower pay get some healthcare free in the Republic.',
    payError: 'Enter your yearly pay in pounds, like 28000',
    partnerPay: 'What is your partner paid a year, before tax?',
    partnerPayHint: 'Enter 0 if they don’t have a job.',
    partnerPayError: 'Enter their yearly pay in pounds, like 28000, or 0',

    gp: both('How many times a year do you see a GP?', 'How many times a year do you both see a GP?'),
    gpHint: both('A rough number is fine.', 'Add your visits together. A rough number is fine.'),
    medicines: both(
      'Do you get prescription medicines most months?',
      'Do either of you get prescription medicines most months?',
    ),
    emergency: both(
      'How many times a year do you go to A&E without seeing a GP first?',
      'How many times a year do either of you go to A&E without seeing a GP first?',
    ),
    emergencyHint: 'The Republic charges for this. Enter 0 if it’s rare.',
    countError: 'Enter a whole number, like 3, or 0',
    insurance: 'Would you buy private health insurance?',
    insuranceHint:
      'You don’t need it to use public hospitals in the Republic. About 2.5 million people there have it.',
  },

  results: {
    headline(h: Headline, couple: boolean, topics: Topic[], amount: string) {
      const who = couple ? 'Together you would pay' : 'You would pay'
      const only = topics.length === 1 ? topics[0] : undefined
      const tax = only === 'tax' ? ' tax' : ''
      const health = only === 'health' ? ' for healthcare' : ''
      if (h.direction === 'same') return `${who} about the same${tax}${health}`
      return `${who} ${h.precision} ${amount} ${h.direction}${tax} a year${health}`
    },
    topicLine: (h: Headline, amount: string) =>
      h.direction === 'same' ? 'About the same' : `${capital(h.precision)} ${amount} ${h.direction}`,
    monthly: (h: Headline, amount: string) => `That is ${h.precision} ${amount} a month.`,
    chart: both('What you would pay a year', 'What you would both pay a year'),
    now: 'Northern Ireland now',
    united: 'United Ireland, on the Republic’s current rules',
    byTopic: 'By topic',

    cards: {
      gp: both(
        'On this pay you would probably get a GP visit card in the Republic, so we counted GP visits as free.',
        'On this pay you would both probably get a GP visit card in the Republic, so we counted GP visits as free.',
      ),
      medical: both(
        'On this pay you would probably get a medical card in the Republic. It covers GP and A&E visits and most of the cost of medicines.',
        'On this pay you would both probably get a medical card in the Republic. It covers GP and A&E visits and most of the cost of medicines.',
      ),
    },
    medicinesNote:
      'We counted prescriptions at the most a household can be charged. You would pay less if yours cost less.',
    limits: {
      tax: 'The tax figures only cover what is taken from wages.',
      health: 'The healthcare figures leave out dentists, opticians and care for children.',
    },

    breakdown: 'How we got these figures',
    ukTax: 'Tax in Northern Ireland, 2026/27',
    ieTax: 'Tax in the Republic of Ireland, 2027',
    ieHealth: 'Healthcare in the Republic of Ireland',
    ukHealth: 'All of these are free in Northern Ireland, apart from private health insurance. We counted that as £0.',
    item: 'Item',
    pounds: 'Pounds',
    euro: 'Euro',
    pay: 'Pay before tax',
    incomeTax: 'Income tax',
    nationalInsurance: 'National Insurance',
    usc: 'Universal Social Charge',
    prsi: 'Social insurance (PRSI)',
    totalTax: 'Total taken',
    takeHome: 'Left after tax',
    gpVisits: 'GP visits',
    medicines: 'Prescriptions, at most',
    emergency: 'A&E visits',
    insurance: 'Health insurance',
    totalHealth: 'Total healthcare',

    assumptions: 'What we assumed',
    assumptionList: {
      all: [
        'Your pay stays the same and is converted to euro at €1 = £0.83743. That was the European Central Bank rate on 21 December 2026.',
      ],
      tax: [
        'You are paid the same amount every week, all year.',
        'You get the standard tax credits and allowances and nothing extra. Pension payments, student loans and credits for children or carers are left out.',
        'The Irish social insurance rate goes from 4.35% to 4.5% on 1 October 2027, as planned.',
      ],
      married: [
        'You are taxed as a couple in the Republic, and claim Marriage Allowance in Northern Ireland if you can.',
      ],
      health: [
        'A GP visit costs €65. GPs in the Republic set their own prices, usually between €50 and €85.',
        'Prescriptions cost no more than €80 a month for a household, or €15 with a medical card.',
        'A&E costs €100 a visit if a GP didn’t send you and you aren’t admitted.',
        'Health insurance costs €1,950 a year for each adult. That is the average price. Yours would depend on the plan, and people who first join after 34 can pay more.',
        'Whether you get a card depends only on your pay. In practice, rent, mortgage and childcare costs can help you qualify on higher pay.',
        'Hospital stays are free for public patients in both places.',
      ],
    },

    sources: 'Sources',
    change: 'Change your answers',
  },

  notFound: {
    title: 'Page not found',
    link: 'Go to the start',
  },
}

function capital(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

type Source = { name: string; url: string }

export const sources: Record<Topic | 'all', Source[]> = {
  all: [
    {
      name: 'European Central Bank: pound sterling rate',
      url: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-gbp.en.html',
    },
  ],
  tax: [
    {
      name: 'GOV.UK: Income Tax rates and Personal Allowances',
      url: 'https://www.gov.uk/income-tax-rates',
    },
    {
      name: 'GOV.UK: National Insurance rates and thresholds 2026 to 2027',
      url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027',
    },
    { name: 'GOV.UK: Marriage Allowance', url: 'https://www.gov.uk/marriage-allowance' },
    {
      name: 'Department of Finance: Budget 2027 tax changes',
      url: 'https://assets.gov.ie/static/documents/c6792805/20261012_Budget_2027_Tax_Policy_Changes_Book.pdf',
    },
    {
      name: 'Revenue: Employee Tax Credit',
      url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/income-and-employment/employee-tax-credit/index.aspx',
    },
    {
      name: 'Citizens Information: Taxation of married people and civil partners',
      url: 'https://www.citizensinformation.ie/en/money-and-tax/tax/income-tax/taxation-of-married-people/',
    },
    {
      name: 'Citizens Information: Universal Social Charge',
      url: 'https://www.citizensinformation.ie/en/money-and-tax/tax/income-tax/universal-social-charge/',
    },
    {
      name: 'Citizens Information: Paying social insurance (PRSI)',
      url: 'https://www.citizensinformation.ie/en/social-welfare/irish-social-welfare-system/social-insurance-prsi/paying-social-insurance/',
    },
  ],
  health: [
    {
      name: 'nidirect: Help with health costs',
      url: 'https://www.nidirect.gov.uk/articles/help-health-costs',
    },
    {
      name: 'HSE: Medical card income limits',
      url: 'https://www2.hse.ie/services/schemes-allowances/medical-cards/applying/how-much-you-can-earn/',
    },
    {
      name: 'Citizens Information: GP visit cards',
      url: 'https://www.citizensinformation.ie/en/health/medical-cards-and-gp-visit-cards/gp-visit-cards/',
    },
    { name: 'GP Compare: published GP prices', url: 'https://gpcompare.ie/gp-visit-cost/' },
    {
      name: 'HSE: Drugs Payment Scheme',
      url: 'https://www2.hse.ie/services/schemes-allowances/drugs-payment-scheme/',
    },
    {
      name: 'HSE: Prescription charges for medical card holders',
      url: 'https://www2.hse.ie/services/schemes-allowances/medical-cards/about-the-medical-card/prescription-charges/',
    },
    {
      name: 'Citizens Information: Charges for hospital services',
      url: 'https://www.citizensinformation.ie/en/health/health-services/gp-and-hospital-services/hospital-charges/',
    },
    {
      name: 'Health Insurance Authority: average price, mid-2026',
      url: 'https://www.hia.ie/sites/default/files/2026-09/Quarter%202%202026%20Market%20Bulletin%20PR.pdf',
    },
  ],
}
