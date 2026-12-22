// Prints the site's text, one sentence or label per line, for pasting into a checker.
import { copy } from '../src/copy.ts'
import type { Headline } from '../src/headline.ts'

const example: Headline = { kind: 'pay', amount: 500, direction: 'more', precision: 'about' }
const { headline, topicLine, monthly } = copy.results
const examples: Record<string, string[]> = {
  step: [copy.questions.step(2, 6)],
  headline: [
    headline(example, false, ['tax'], '£500'),
    headline({ ...example, direction: 'less' }, true, ['health'], '£500'),
    headline({ ...example, kind: 'get' }, false, ['children'], '£500'),
    headline({ ...example, kind: 'net', precision: 'at least' }, false, ['tax', 'children'], '£500'),
  ],
  topicLine: [topicLine(example, '£500')],
  monthly: [monthly(example, '£40')],
}

function print(value: unknown, key = ''): void {
  if (typeof value === 'string') value && console.log(value)
  else if (typeof value === 'function') {
    if (!examples[key]) throw new Error(`Add an example for "${key}"`)
    examples[key].forEach((line) => console.log(line))
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([name, child]) => print(child, name))
  }
}

print(copy)
