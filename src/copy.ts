// Every word on the site lives here, so it can be read, edited and checked in one place.
// Run `npm run copy` to print it as plain text.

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
    tax: 'Tax',
    taxHint: 'Income tax and social insurance taken from your wages',
    error: 'Choose at least one topic',
  },

  questions: {
    step: (step: number, total: number) => `Question ${step} of ${total}`,
    covers:
      'This covers employees under 66 whose only income is their wages. It doesn’t cover self-employment, pensions or benefits yet.',
    household: 'Who is this for?',
    single: 'Just me',
    couple: 'Me and my partner',
    married: 'Are you married or in a civil partnership?',
    marriedHint: 'It affects your tax in both places.',
    yes: 'Yes',
    no: 'No',
    pay: 'What are you paid a year, before tax?',
    partnerPay: 'What is your partner paid a year, before tax?',
    partnerPayHint: 'Enter 0 if they don’t have a job.',
    submit: 'See the comparison',
    errorPay: 'Enter your yearly pay in pounds, like 28000',
    errorPartnerPay: 'Enter their yearly pay in pounds, like 28000, or 0',
  },

  results: {
    more: (amount: string) => `You would pay about ${amount} more tax a year`,
    less: (amount: string) => `You would pay about ${amount} less tax a year`,
    same: 'You would pay about the same tax',
    moreCouple: (amount: string) => `Together you would pay about ${amount} more tax a year`,
    lessCouple: (amount: string) => `Together you would pay about ${amount} less tax a year`,
    sameCouple: 'Together you would pay about the same tax',
    monthly: (amount: string) => `That is about ${amount} a month.`,
    chart: 'Tax and social insurance you would pay a year',
    chartCouple: 'Tax and social insurance you would both pay a year',
    now: 'Northern Ireland now',
    united: 'United Ireland, on the Republic’s current rules',
    limits:
      'This only covers what is taken from wages. It leaves out prices, healthcare and everything else.',

    breakdown: 'How we got these figures',
    ukYear: 'Northern Ireland, 2026/27',
    ieYear: 'Republic of Ireland, 2027',
    item: 'Item',
    pounds: 'Pounds',
    euro: 'Euro',
    pay: 'Pay before tax',
    incomeTax: 'Income tax',
    nationalInsurance: 'National Insurance',
    usc: 'Universal Social Charge',
    prsi: 'Social insurance (PRSI)',
    total: 'Total taken',
    takeHome: 'Left after tax',

    assumptions: 'What we assumed',
    assumptionList: [
      'Your pay stays the same and is converted to euro at €1 = £0.83743. That was the European Central Bank rate on 21 December 2026.',
      'You are paid the same amount every week, all year.',
      'You get the standard tax credits and allowances and nothing extra. Pension payments, student loans and credits for children or carers are left out.',
      'The Irish social insurance rate goes from 4.35% to 4.5% on 1 October 2027, as planned.',
    ],
    assumptionsMarried:
      'You are taxed as a couple in the Republic, and claim Marriage Allowance in Northern Ireland if you can.',

    sources: 'Sources',
    change: 'Change your answers',
  },

  notFound: {
    title: 'Page not found',
    link: 'Go to the start',
  },
}

export const sources = [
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
  {
    name: 'European Central Bank: pound sterling rate',
    url: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-gbp.en.html',
  },
]
