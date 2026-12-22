const toNearestTen = (n: number) => Math.round(n / 10) * 10

export type TopicTotal = {
  /** Pounds a year. */
  now: number
  united: number
  /** True when `united` is the most it could be, not an estimate. */
  isUpperLimit: boolean
}

export type Headline = {
  now: number
  united: number
  amount: number
  direction: 'more' | 'less' | 'same'
  /** If the cost could be lower than shown, "more" is at most this and "less" is at least this. */
  precision: 'about' | 'up to' | 'at least'
}

/** Rounds each topic before adding, so the figures on the page add up. */
export function headlineFor(topics: TopicTotal[]): Headline {
  const now = topics.reduce((sum, topic) => sum + toNearestTen(topic.now), 0)
  const united = topics.reduce((sum, topic) => sum + toNearestTen(topic.united), 0)
  const direction = united > now ? 'more' : united < now ? 'less' : 'same'
  const isUpperLimit = topics.some((topic) => topic.isUpperLimit)
  return {
    now,
    united,
    amount: Math.abs(united - now),
    direction,
    precision: !isUpperLimit ? 'about' : direction === 'less' ? 'at least' : 'up to',
  }
}
