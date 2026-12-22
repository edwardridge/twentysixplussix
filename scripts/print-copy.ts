// Prints the site's text, one sentence or label per line, for pasting into a checker.
import { copy } from '../src/copy.ts'
import type { Headline } from '../src/headline.ts'

const example: Headline = { now: 0, united: 500, amount: 500, direction: 'more', precision: 'about' }
const examples: Record<string, string[]> = {
  step: [copy.questions.step(2, 6)],
  headline: [
    copy.results.headline(example, false, ['tax'], '£500'),
    copy.results.headline({ ...example, direction: 'less' }, true, ['health'], '£500'),
    copy.results.headline({ ...example, precision: 'up to' }, false, ['tax', 'health'], '£500'),
  ],
  topicLine: [copy.results.topicLine(example, '£500')],
  monthly: [copy.results.monthly(example, '£40')],
}

function print(value: unknown, key = ''): void {
  if (typeof value === 'string') console.log(value)
  else if (typeof value === 'function') {
    if (!examples[key]) throw new Error(`Add an example for "${key}"`)
    examples[key].forEach((line) => console.log(line))
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([name, child]) => print(child, name))
  }
}

print(copy)
