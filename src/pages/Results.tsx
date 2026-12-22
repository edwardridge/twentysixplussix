import type { ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { useAnswers } from '../answers.ts'
import { copy, sources } from '../copy.ts'
import { headlineFor, sumOf } from '../headline.ts'
import { PageTitle } from '../PageTitle.tsx'
import { calculate, type TopicResult } from '../results.ts'
import { stepsFor } from '../steps.ts'
import type { compareHealth } from '../topics/health/compare.ts'
import { totalOf } from '../topics/simple.ts'
import type { compareTax } from '../topics/tax/compare.ts'

const text = copy.results

const money = (currency: 'GBP' | 'EUR') => {
  const format = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  })
  return (amount: number) => format.format(amount)
}
const totals = [text.total, text.totalTax, text.totalHealth]
const gbp = money('GBP')
const eur = money('EUR')

export function Results() {
  const { answers } = useAnswers()
  const results = calculate(answers)
  // Answers aren't kept, so a refresh here has nothing to show.
  if (!results) return <Navigate to="/" replace />

  const { topics } = answers
  // The pension comes later in life, so it only leads the page when it is the only topic.
  const pension = topics.length > 1 ? results.find(({ topic }) => topic === 'pension') : undefined
  const main = results.filter((result) => result !== pension)

  const steps = stepsFor(answers)
  const who = steps.includes('who') && answers.household === 'couple' ? 'couple' : 'single'
  const headline = headlineFor(main)
  const monthly = Math.round(headline.amount / 12 / 5) * 5
  const health = results.find((result) => result.topic === 'health')?.health
  const limits = topics.map((topic) => text.limits[topic]).filter(Boolean)

  const taxedAsCouple = steps.includes('married') && answers.married === 'yes'

  return (
    <>
      <Link className="back" to={steps.length > 0 ? `/questions/${steps[0]}` : '/topics'}>
        {text.change}
      </Link>
      <PageTitle>
        {text.headline(
          headline,
          who === 'couple',
          main.map(({ topic }) => topic),
          gbp(headline.amount),
        )}
      </PageTitle>
      {monthly > 0 && <p className="intro">{text.monthly(headline, gbp(monthly))}</p>}

      <p>{text.onlyChosen}</p>

      <Bars results={main} kind="pay" />
      <Bars results={main} kind="get" />

      {main.length > 1 && (
        <section>
          <h2>{text.byTopic}</h2>
          <dl className="by-topic">
            {main.map((result) => {
              const one = headlineFor([result])
              return (
                <div key={result.topic}>
                  <dt>{copy.topics.names[result.topic]}</dt>
                  <dd>{text.topicLine(one, gbp(one.amount))}</dd>
                </div>
              )
            })}
          </dl>
        </section>
      )}

      {pension && (
        <section>
          <h2>{text.retire}</h2>
          <p>
            {text.headline(
              headlineFor([pension]),
              who === 'couple',
              ['pension'],
              gbp(headlineFor([pension]).amount),
            )}
            . {text.retireNote}
          </p>
          <Bars results={[pension]} kind="get" />
        </section>
      )}

      {health?.card && <p>{text.cards[health.card][who]}</p>}
      {health?.isUpperLimit && <p>{text.medicinesNote}</p>}
      {limits.map((limit) => (
        <p key={limit}>{limit}</p>
      ))}

      <details>
        <summary>{text.breakdown}</summary>
        {results.map((result) => (
          <Breakdown key={result.topic} result={result} />
        ))}
      </details>

      <details>
        <summary>{text.assumptions}</summary>
        <List title={text.general} items={text.assumptionList.all} />
        {topics.map((topic) => (
          <List
            key={topic}
            title={copy.topics.names[topic]}
            items={[
              ...text.assumptionList[topic],
              ...(topic === 'tax' && taxedAsCouple ? text.assumptionList.married : []),
            ]}
          />
        ))}
      </details>

      <details>
        <summary>{text.sources}</summary>
        <List title={text.general} items={sources.all.map(toLink)} />
        {topics.map((topic) => (
          <List
            key={topic}
            title={copy.topics.names[topic]}
            items={sources[topic].map(toLink)}
          />
        ))}
      </details>

      <p className="footnote">{copy.home.guide}</p>
    </>
  )
}

const toLink = ({ name, url }: { name: string; url: string }) => <a href={url}>{name}</a>

function List({ title, items }: { title: string; items: ReactNode[] }) {
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </>
  )
}

/** Two bars comparing what is paid, or what is received. Shows nothing if no topic is that kind. */
function Bars({ results, kind }: { results: TopicResult[]; kind: 'pay' | 'get' }) {
  if (!results.some((result) => result.kind === kind)) return null
  const { now, united } = sumOf(results, kind)
  const longest = Math.max(now, united)
  return (
    <figure className="bars">
      <figcaption>{text.chart[kind]}</figcaption>
      <Bar label={text.now} amount={now} longest={longest} />
      <Bar label={text.united} amount={united} longest={longest} />
    </figure>
  )
}

function Breakdown({ result }: { result: TopicResult }) {
  if (result.topic === 'tax') return <TaxTables {...result.tax} />
  if (result.topic === 'health') return <HealthTable {...result.health} />
  const { now, united } = totalOf(result.rows)
  const rows = result.rows.map((row): [string, ...string[]] => [
    text.rows[row.name],
    gbp(row.now),
    eur(row.united.eur),
    gbp(row.united.gbp),
  ])
  if (rows.length > 1) rows.push([text.total, gbp(now), eur(united.eur), gbp(united.gbp)])
  return (
    <Table
      caption={copy.topics.names[result.topic]}
      columns={[text.nowShort, text.unitedEuro, text.unitedPounds]}
      rows={rows}
    />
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
            className={totals.includes(label) ? 'total' : undefined}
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
