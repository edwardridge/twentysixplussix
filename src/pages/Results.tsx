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
  const { household } = readHousehold(answers)
  // Answers aren't kept, so a refresh here has nothing to show.
  if (!household) return <Navigate to="/" replace />

  const { headline, uk, ie, payGbp, payEur } = compare(household)
  const couple = household.kind === 'couple'
  const amount = gbp(Math.abs(headline.difference))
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
      <Link to="/tax">{text.change}</Link>
      <PageTitle>{title}</PageTitle>
      <dl className="figures">
        <div>
          <dt>{text.now}</dt>
          <dd>{gbp(headline.now)}</dd>
        </div>
        <div>
          <dt>{text.united}</dt>
          <dd>{gbp(headline.united)}</dd>
        </div>
      </dl>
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

      <p className="after">{copy.home.guide}</p>
    </>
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
