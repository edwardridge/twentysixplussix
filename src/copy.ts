// Every word on the site lives here, so it can be read, edited and checked in one place.
// Run `npm run copy` to print it as plain text.
import type { Topic } from './answers.ts'
import type { Headline } from './headline.ts'
import type { RowName } from './topics/simple.ts'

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
      'Compare what you pay and get in Northern Ireland now with what you would under the Republic of Ireland’s rules.',
    start: 'Start',
    guide: 'This is a guide, not a forecast. If a united Ireland happened, the rules could change.',
    neutral: 'We are not for or against a united Ireland.',
    privacy: 'We don’t store or send your answers. They are gone when you close or refresh the page.',
  },

  topics: {
    title: 'What do you want to compare?',
    hint: 'Choose one or more.',
    pay: 'What you pay',
    get: 'What you get',
    names: {
      tax: 'Tax on wages',
      health: 'Healthcare',
      property: 'Property tax',
      car: 'Car tax',
      tv: 'TV licence',
      students: 'Student fees',
      children: 'Child Benefit',
      pension: 'State Pension',
    } satisfies Record<Topic, string>,
    hints: {
      tax: 'Income tax and social insurance',
      health: 'GP visits, prescriptions, A&E and health insurance',
      property: 'For people who own their home',
      car: 'For cars first registered since July 2008',
      tv: 'No questions to answer',
      students: 'For a first degree',
      children: 'For parents',
      pension: 'What you would get when you retire',
    } satisfies Record<Topic, string>,
    error: 'Choose at least one topic',
  },

  questions: {
    step: (step: number, total: number) => `Question ${step} of ${total}`,
    covers:
      'This covers employees under 66 whose only income is their wages. It doesn’t cover income from self-employment, pensions or benefits yet.',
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

    rates: 'How much is your rates bill a year?',
    ratesHint: 'Use the amount after any discount. The average in 2025/26 was £1,239.',
    ratesError: 'Enter your yearly rates bill in pounds, like 1200',
    homeValue: 'What is your home worth?',
    homeValueHint: 'Use what it would sell for today, not the value on your rates bill.',
    homeValueError: 'Enter what your home is worth in pounds, like 200000',

    carAge: 'When was your car first registered?',
    carAgeHint: 'If you have more than one car, pick one.',
    carAges: {
      '2008': 'July 2008 to March 2017',
      '2017': 'April 2017 to December 2020',
      '2021': 'January 2021 or later',
    },
    carCo2: 'What are your car’s CO2 emissions?',
    carCo2Hint: 'The number is in grams per kilometre (g/km) on your V5C logbook. Enter 0 if your car is electric.',
    carCo2Error: 'Enter a whole number, like 120, or 0',

    students: 'How many students are you comparing fees for?',
    studentsHint: 'Count people from Northern Ireland doing a first degree there.',
    children: 'How many children do you have?',
    childrenHint: 'Count children under 16, and those under 19 who are still at school.',
    smallCountError: 'Enter a whole number up to 20',

    pension: 'How many years will you have paid National Insurance when you retire?',
    partnerPension: 'How many years will your partner have paid National Insurance when they retire?',
    pensionHint: 'Include years with National Insurance credits, such as time spent raising children. You need at least 10 years to get a pension in either place.',
    pensionError: 'Enter a whole number of years up to 60',
  },

  results: {
    /** Finishes a headline about one topic: "You would pay about £660 less a year in tax". */
    ending: {
      tax: 'in tax',
      health: 'for healthcare',
      property: 'in property tax and bin charges',
      car: 'in car tax',
      tv: 'for a TV licence',
      students: 'in student fees',
      children: 'in Child Benefit',
      pension: 'in State Pension',
    } satisfies Record<Topic, string>,
    headline(h: Headline, couple: boolean, topics: Topic[], amount: string) {
      const who = couple ? 'Together you would' : 'You would'
      const ending = topics.length === 1 ? ` ${copy.results.ending[topics[0]!]}` : ''
      if (h.kind === 'net') {
        if (h.direction === 'same') return `${who} be about as well off as now`
        const change = h.direction === 'more' ? 'better' : 'worse'
        return `${who} be ${h.precision} ${amount} a year ${change} off`
      }
      if (h.direction === 'same') return `${who} ${h.kind} about the same${ending}`
      return `${who} ${h.kind} ${h.precision} ${amount} ${h.direction} a year${ending}`
    },
    topicLine(h: Headline, amount: string) {
      const verb = h.kind === 'pay' ? 'Pay' : 'Get'
      if (h.direction === 'same') return `${verb} about the same`
      return `${verb} ${h.precision} ${amount} ${h.direction}`
    },
    monthly: (h: Headline, amount: string) => `That is ${h.precision} ${amount} a month.`,
    chart: { pay: 'What you would pay a year', get: 'What you would get a year' },
    retire: 'When you retire',
    retireNote: 'We haven’t added this to the figure at the top, because you would get it later.',
    now: 'Northern Ireland now',
    united: 'United Ireland, on the Republic’s current rules',
    byTopic: 'By topic, a year',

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
    onlyChosen: 'This only counts the topics you chose. It leaves out everything else, like prices and changes in wages.',
    general: 'General',
    limits: {
      tax: 'The tax figures only cover what is taken from wages.',
      health: 'The healthcare figures leave out dentists, opticians and care for children.',
      property: 'Rates also pay for bin collection. In the Republic you pay a private company for that, so we added it.',
      car: '',
      tv: '',
      students:
        'Students from Northern Ireland can borrow their fees and pay them back later. In the Republic fees are paid up front, but some families get a grant to cover them.',
      children: '',
      pension: 'The pension figures are before tax.',
    } satisfies Record<Topic, string>,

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
    total: 'Total',
    nowShort: 'NI now',
    unitedEuro: 'Republic, euro',
    unitedPounds: 'Republic, pounds',
    rows: {
      childBenefit: 'Child Benefit',
      childBenefitCharge: 'Paid back because of high pay',
      pension: 'Your State Pension',
      partnerPension: 'Your partner’s State Pension',
      homeTax: 'Rates, or Local Property Tax',
      bins: 'Bin collection',
      carTax: 'Car tax',
      tvLicence: 'TV licence',
      studentFees: 'Student fees',
    } satisfies Record<RowName, string>,

    assumptions: 'What we assumed',
    assumptionList: {
      all: [
        'Pounds and euro are converted at €1 = £0.83743. That was the European Central Bank rate on 21 December 2026.',
      ],
      tax: [
        'Your pay would stay the same.',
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
      property: [
        'Local Property Tax is at the standard rate for 2026 to 2030. Councils can raise or lower it.',
        'Bin collection costs €350 a year. Prices in the Republic usually run from about €270 to €440.',
      ],
      car: [
        'The car isn’t new. The first year’s tax is different in Northern Ireland.',
        'The car cost less than £40,000, or £50,000 if it is electric. Tax in Northern Ireland is higher for five years on dearer cars.',
        'We used 2026/27 rates for Northern Ireland and current rates for the Republic.',
      ],
      tv: ['A colour TV licence costs £180 in Northern Ireland and €160 in the Republic.'],
      students: [
        'Fees are for 2026/27: £4,985 at universities in Northern Ireland and €2,350 in the Republic.',
        'No grants are counted.',
      ],
      children: [
        'Child Benefit is £27.05 a week for the first child and £17.90 for each other child in Northern Ireland. It is €140 a month for each child in the Republic.',
        'In Northern Ireland, a parent earning over £60,000 pays some of it back. Over £80,000 they pay back all of it.',
        'Northern Ireland pays up to age 20 for children still at school or in training. The Republic stops at 19.',
      ],
      pension: [
        'The full pension is £241.30 a week in Northern Ireland for 2026/27, and €309.30 a week in the Republic from January 2027.',
        'You need 35 years of contributions for the full amount in Northern Ireland, and 40 in the Republic. With fewer years you get a share of it.',
        'You reached State Pension age after April 2016, or haven’t reached it yet, and were never contracted out of the State Pension.',
        'The Republic is still changing how it works out pensions. We used the method that will apply to everyone from 2034.',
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
  property: [
    {
      name: 'Department of Finance: Regional rate 2026/27',
      url: 'https://www.finance-ni.gov.uk/news/executive-agrees-regional-rate-202627',
    },
    {
      name: 'Revenue: Local Property Tax bands and rates',
      url: 'https://www.revenue.ie/en/property/local-property-tax/valuing-your-property/valuation-bands-rates.aspx',
    },
    { name: 'Bin Compare: bin collection prices', url: 'https://bincompare.ie/' },
  ],
  car: [
    {
      name: 'GOV.UK: Rates of vehicle tax, April 2026',
      url: 'https://assets.publishing.service.gov.uk/media/69a83810dcb774b435560510/v149-rates-of-vehicle-tax-for-cars-motorcycles-light-goods-vehicles-and-private-light-goods-vehicles-april-2026.pdf',
    },
    {
      name: 'Department of Transport: Motor tax rates',
      url: 'https://assets.gov.ie/static/documents/motor-tax-rates-01-january-2021.pdf',
    },
  ],
  tv: [
    {
      name: 'GOV.UK: TV licence fee 2026/27',
      url: 'https://www.gov.uk/government/news/cost-of-tv-licence-fee-set-for-202627',
    },
    {
      name: 'Citizens Information: TV licences',
      url: 'https://www.citizensinformation.ie/en/consumer/phone-internet-tv-and-postal-services/tv-licences/',
    },
  ],
  students: [
    {
      name: 'Queen’s University Belfast: Tuition fees',
      url: 'https://www.qub.ac.uk/home/Study/Undergraduate/Fees-and-scholarships/Tuition-fees',
    },
    {
      name: 'Higher Education Authority: Student contribution',
      url: 'https://hea.ie/funding-governance-performance/funding/student-finance/course-fees/',
    },
  ],
  children: [
    {
      name: 'GOV.UK: Child Benefit rates',
      url: 'https://www.gov.uk/government/publications/rates-and-allowances-tax-credits-child-benefit-and-guardians-allowance/tax-credits-child-benefit-and-guardians-allowance',
    },
    {
      name: 'GOV.UK: High Income Child Benefit Charge',
      url: 'https://www.gov.uk/government/publications/income-tax-increasing-the-high-income-child-benefit-charge-threshold/the-high-income-child-benefit-charge-threshold',
    },
    {
      name: 'Citizens Information: Child Benefit',
      url: 'https://www.citizensinformation.ie/en/social-welfare/families-and-children/child-benefit/',
    },
  ],
  pension: [
    {
      name: 'nidirect: Understanding and qualifying for new State Pension',
      url: 'https://www.nidirect.gov.uk/articles/understanding-and-qualifying-new-state-pension',
    },
    {
      name: 'GOV.UK: Benefit and pension rates 2026 to 2027',
      url: 'https://www.gov.uk/government/publications/benefit-and-pension-rates-2026-to-2027/proposed-benefit-and-pension-rates-2026-to-2027',
    },
    {
      name: 'Department of Social Protection: Budget 2027 rates',
      url: 'https://www.gov.ie/en/department-of-social-protection/publications/budget-2027/',
    },
    {
      name: 'Department of Social Protection: How to calculate your State Pension',
      url: 'https://www.gov.ie/en/department-of-social-protection/publications/how-to-calculate-your-state-pension-contributory-rate/',
    },
  ],
}
