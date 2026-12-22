import { Link, Navigate } from 'react-router'
import { useAnswers } from '../answers.ts'
import { copy, sources } from '../copy.ts'
import { readHousehold } from '../household.ts'
import { PageTitle } from '../PageTitle.tsx'
import { compare } from '../tax/compare.ts'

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
  const household = readHousehold(answers)
  // Answers aren't kept, so a refresh here has nothing to show.
  if (!household) return <Navigate to="/" replace />

  const { headline, uk, ie, payGbp, payEur } = compare(household)
  const couple = household.kind === 'couple'
  const amount = gbp(Math.abs(headline.difference))
  const monthly = Math.round(Math.abs(headline.difference) / 12 / 5) * 5
  const longest = Math.max(headline.now, headline.united)
  const title =
    headline.difference > 0
      ? (couple ? text.moreCouple : text.more)(amount)
      : headline.difference < 0
        ? (couple ? text.lessCouple : text.less)(amount)
        : couple
          ? text.sameCouple
          : text.same

  return (
    <>
      <Link className="back" to="/tax/who">{text.change}</Link>
      <PageTitle>{title}</PageTitle>
      {monthly > 0 && <p className="intro">{text.monthly(gbp(monthly))}</p>}
      <figure className="bars">
        <figcaption>{couple ? text.chartCouple : text.chart}</figcaption>
        <Bar label={text.now} amount={headline.now} longest={longest} />
        <Bar label={text.united} amount={headline.united} longest={longest} />
      </figure>
      <p>{text.limits}</p>

      <details>
        <summary>{text.breakdown}</summary>
        <Table
          caption={text.ukYear}
          columns={[text.pounds]}
          rows={[
            [text.pay, gbp(payGbp)],
            [text.incomeTax, gbp(uk.incomeTax)],
            [text.nationalInsurance, gbp(uk.nationalInsurance)],
            [text.total, gbp(uk.total)],
            [text.takeHome, gbp(payGbp - uk.total)],
          ]}
        />
        <Table
          caption={text.ieYear}
          columns={[text.euro, text.pounds]}
          rows={[
            [text.pay, eur(payEur), gbp(payGbp)],
            [text.incomeTax, eur(ie.incomeTax.eur), gbp(ie.incomeTax.gbp)],
            [text.usc, eur(ie.usc.eur), gbp(ie.usc.gbp)],
            [text.prsi, eur(ie.prsi.eur), gbp(ie.prsi.gbp)],
            [text.total, eur(ie.total.eur), gbp(ie.total.gbp)],
            [text.takeHome, eur(payEur - ie.total.eur), gbp(payGbp - ie.total.gbp)],
          ]}
        />
      </details>

      <details>
        <summary>{text.assumptions}</summary>
        <ul>
          {text.assumptionList.map((item) => (
            <li key={item}>{item}</li>
          ))}
          {couple && household.married && <li>{text.assumptionsMarried}</li>}
        </ul>
      </details>

      <details>
        <summary>{text.sources}</summary>
        <ul>
          {sources.map(({ name, url }) => (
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
          <tr key={label} className={label === text.total ? 'total' : undefined}>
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
