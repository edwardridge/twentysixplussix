import { Link, Navigate } from 'react-router'
import { useAnswers, type Topic } from '../answers.ts'
import { copy, sources } from '../copy.ts'
import { headlineFor, type TopicTotal } from '../headline.ts'
import { compareHealth } from '../health/compare.ts'
import { PageTitle } from '../PageTitle.tsx'
import { readAnswers } from '../steps.ts'
import { compareTax } from '../tax/compare.ts'

const text = copy.results

const money = (currency: 'GBP' | 'EUR') => {
  const format = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  })
  return (amount: number) => format.format(amount)
}
const gbp = money('GBP')
const eur = money('EUR')

export function Results() {
  const { answers } = useAnswers()
  const given = readAnswers(answers)
  // Answers aren't kept, so a refresh here has nothing to show.
  if (!given) return <Navigate to="/" replace />

  const { topics } = answers
  const { household, needs } = given
  const who = household.kind
  const tax = compareTax(household)
  const health = compareHealth(household, needs)
  const showHealth = topics.includes('health')

  const totals: Record<Topic, TopicTotal> = {
    tax: { now: tax.uk.total, united: tax.ie.total.gbp, isUpperLimit: false },
    health: { now: 0, united: health.total.gbp, isUpperLimit: health.isUpperLimit },
  }
  const headline = headlineFor(topics.map((topic) => totals[topic]))
  const monthly = Math.round(headline.amount / 12 / 5) * 5
  const longest = Math.max(headline.now, headline.united)

  const assumptions = [
    ...text.assumptionList.all,
    ...topics.flatMap((topic) => text.assumptionList[topic]),
    ...(household.kind === 'couple' && household.married ? text.assumptionList.married : []),
  ]

  return (
    <>
      <Link className="back" to="/questions/who">
        {text.change}
      </Link>
      <PageTitle>
        {text.headline(headline, who === 'couple', topics, gbp(headline.amount))}
      </PageTitle>
      {monthly > 0 && <p className="intro">{text.monthly(headline, gbp(monthly))}</p>}

      <figure className="bars">
        <figcaption>{text.chart[who]}</figcaption>
        <Bar label={text.now} amount={headline.now} longest={longest} />
        <Bar label={text.united} amount={headline.united} longest={longest} />
      </figure>

      {topics.length > 1 && (
        <section>
          <h2>{text.byTopic}</h2>
          <dl className="by-topic">
            {topics.map((topic) => {
              const one = headlineFor([totals[topic]])
              return (
                <div key={topic}>
                  <dt>{copy.topics[topic]}</dt>
                  <dd>{text.topicLine(one, gbp(one.amount))}</dd>
                </div>
              )
            })}
          </dl>
        </section>
      )}

      {showHealth && health.card && <p>{text.cards[health.card][who]}</p>}
      {showHealth && health.isUpperLimit && <p>{text.medicinesNote}</p>}
      <p>{topics.map((topic) => text.limits[topic]).join(' ')}</p>

      <details>
        <summary>{text.breakdown}</summary>
        {topics.includes('tax') && <TaxTables {...tax} />}
        {showHealth && <HealthTable {...health} />}
      </details>

      <details>
        <summary>{text.assumptions}</summary>
        <ul>
          {assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>

      <details>
        <summary>{text.sources}</summary>
        <ul>
          {[...topics.flatMap((topic) => sources[topic]), ...sources.all].map(({ name, url }) => (
            <li key={url}>
              <a href={url}>{name}</a>
            </li>
          ))}
        </ul>
      </details>

      <p className="footnote">{copy.home.guide}</p>
    </>
  )
}

function TaxTables({ uk, ie, payGbp, payEur }: ReturnType<typeof compareTax>) {
  return (
    <>
      <Table
        caption={text.ukTax}
        columns={[text.pounds]}
        rows={[
          [text.pay, gbp(payGbp)],
          [text.incomeTax, gbp(uk.incomeTax)],
          [text.nationalInsurance, gbp(uk.nationalInsurance)],
          [text.totalTax, gbp(uk.total)],
          [text.takeHome, gbp(payGbp - uk.total)],
        ]}
      />
      <Table
        caption={text.ieTax}
        columns={[text.euro, text.pounds]}
        rows={[
          [text.pay, eur(payEur), gbp(payGbp)],
          [text.incomeTax, eur(ie.incomeTax.eur), gbp(ie.incomeTax.gbp)],
          [text.usc, eur(ie.usc.eur), gbp(ie.usc.gbp)],
          [text.prsi, eur(ie.prsi.eur), gbp(ie.prsi.gbp)],
          [text.totalTax, eur(ie.total.eur), gbp(ie.total.gbp)],
          [text.takeHome, eur(payEur - ie.total.eur), gbp(payGbp - ie.total.gbp)],
        ]}
      />
    </>
  )
}

function HealthTable({ lines, total }: ReturnType<typeof compareHealth>) {
  const row = (label: string, line: { eur: number; gbp: number }): [string, string, string] => [
    label,
    eur(line.eur),
    gbp(line.gbp),
  ]
  return (
    <>
      <Table
        caption={text.ieHealth}
        columns={[text.euro, text.pounds]}
        rows={[
          row(text.gpVisits, lines.gp),
          row(text.medicines, lines.medicines),
          row(text.emergency, lines.emergency),
          row(text.insurance, lines.insurance),
          row(text.totalHealth, total),
        ]}
      />
      <p>{text.ukHealth}</p>
    </>
  )
}

function Bar({ label, amount, longest }: { label: string; amount: number; longest: number }) {
  return (
    <div className="bar">
      <span>{label}</span>
      <strong>{gbp(amount)}</strong>
      <div className="track" aria-hidden="true">
        <div style={{ width: `${longest ? (amount / longest) * 100 : 0}%` }} />
      </div>
    </div>
  )
}

function Table(props: { caption: string; columns: string[]; rows: [string, ...string[]][] }) {
  return (
    <table>
      <caption>{props.caption}</caption>
      <thead>
        <tr>
          <th scope="col">{text.item}</th>
          {props.columns.map((column) => (
            <th scope="col" key={column}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.rows.map(([label, ...cells]) => (
          <tr
            key={label}
            className={label === text.totalTax || label === text.totalHealth ? 'total' : undefined}
          >
            <th scope="row">{label}</th>
            {cells.map((cell, index) => (
              <td key={index}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
