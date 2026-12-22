const toNearestTen = (n: number) => Math.round(n / 10) * 10

export type TopicTotal = {
  /** Whether people pay this or get it. */
  kind: 'pay' | 'get'
  /** Pounds a year. */
  now: number
  united: number
  /** True when `united` is the most it could cost, not an estimate. */
  isUpperLimit: boolean
}

export type Headline = {
  /** "net" when some topics are paid and others received. */
  kind: 'pay' | 'get' | 'net'
  amount: number
  /** For "pay" and "get", more or less money changes hands. For "net", more means better off. */
  direction: 'more' | 'less' | 'same'
  /** If a cost could be lower than shown, a loss is at most this and a gain is at least this. */
  precision: 'about' | 'up to' | 'at least'
}

/** Rounds each topic before adding, so the figures on the page add up. */
export function sumOf(topics: TopicTotal[], kind: 'pay' | 'get') {
  const chosen = topics.filter((topic) => topic.kind === kind)
  return {
    now: chosen.reduce((sum, topic) => sum + toNearestTen(topic.now), 0),
    united: chosen.reduce((sum, topic) => sum + toNearestTen(topic.united), 0),
  }
}

export function headlineFor(topics: TopicTotal[]): Headline {
  const pay = sumOf(topics, 'pay')
  const get = sumOf(topics, 'get')
  const gain = get.united - get.now - (pay.united - pay.now)

  const kinds = new Set(topics.map((topic) => topic.kind))
  const kind = kinds.size > 1 ? 'net' : topics[0]!.kind
  const change = kind === 'pay' ? -gain : gain
  const isUpperLimit = topics.some((topic) => topic.isUpperLimit)
  return {
    kind,
    amount: Math.abs(gain),
    direction: change > 0 ? 'more' : change < 0 ? 'less' : 'same',
    precision: !isUpperLimit ? 'about' : gain > 0 ? 'at least' : 'up to',
  }
}
