// Prints the site's text, one sentence or label per line, for pasting into a checker.
import { copy } from '../src/copy.ts'

function print(value: unknown): void {
  if (typeof value === 'string') console.log(value)
  else if (typeof value === 'function') console.log(value.length === 2 ? value(1, 2) : value('£500'))
  else if (value && typeof value === 'object') Object.values(value).forEach(print)
}

print(copy)
