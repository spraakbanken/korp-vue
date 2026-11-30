import { assignWith, compact, memoize, partition, range, sumBy } from "lodash-es"
import { backendQuery } from "./client"
import settings from "@/core/config"
import { corpusListing } from "../corpora/corpusListing"
import type { TokenDistributionPeriod, UndatedTokenDistributionPeriod } from "./korp-api"
import { auth } from "../auth"
import { isDated } from "../time"

export type GlobalTimeData = TimeData & {
  corpora: { [id: string]: TimeData }
}

type TimeData = {
  dated: YearSeries
  undated: number
}

/** Numeric data by year. */
export type YearSeries = Record<number, number>

type Period = TokenDistributionPeriod | UndatedTokenDistributionPeriod

/**
 * Time data, if available.
 *
 * This gets set in `getTimeData()`, so make sure to await that before using this.
 */
export let timeData: GlobalTimeData | undefined

/** Fetch and process time data for all corpora in the mode. */
export const getTimeData: () => Promise<GlobalTimeData | undefined> = memoize(async () => {
  if (!settings.has_timespan) return undefined

  const corpora = corpusListing.corpora
    .filter((corpus) => !corpus.protected || auth.getCredentials().includes(corpus.id))
    .map((corpus) => corpus.id)
  if (!corpora.length) return undefined

  const data = await backendQuery("/token-distribution", { corpora, granularity: "year" })

  const { dated, undated } = normalizeYearDistribution(data.combined!)

  // Store time data for non-async use
  timeData = {
    dated,
    undated,
    corpora: {},
  }

  // Process corpus-specific data
  for (const [id, periods] of Object.entries(data.corpora!)) {
    const corpus = corpusListing.get(id)
    timeData.corpora[id] = normalizeYearDistribution(periods)
    // Enable the special date interval search attribute for corpora that have some timestamped data
    if (Object.keys(timeData.corpora[id].dated).length) {
      corpus.common_attributes ??= {}
      corpus.common_attributes.date_interval = true
    }
  }
  // Update list of common attributes
  corpusListing.updateAttributes()

  return timeData
})

function normalizeYearDistribution(periods: Period[]) {
  const [datedPeriods, undatedPeriods] = partition(periods, isDated<TokenDistributionPeriod>)
  const undated = sumBy(undatedPeriods, (period) => period.tokens)

  const dated: Record<number, number> = {}
  for (const period of datedPeriods) {
    if (!period.tokens) continue
    const startYear = parseInt(period.start.slice(0, 4))
    const endYear = parseInt(period.end.slice(0, 4))
    const years = range(startYear, endYear + 1)
    for (const year of years) dated[year] = period.tokens
  }

  return { dated, undated }
}

/** Sum time data for given corpus ids */
export function combineCorpusTimeData(ids: string[], data = timeData): TimeData {
  const corpusTimeData = compact(ids.map((id) => data?.corpora[id]))
  // Sum the counts by year of all corpora
  const dated = assignWith<YearSeries>(
    {},
    ...corpusTimeData.map((corpus) => corpus.dated),
    (sum: number | undefined, value: number) => (sum || 0) + value,
  )
  // Sum undated token count
  const undated = sumBy(corpusTimeData, (corpus) => corpus.undated)
  return { dated, undated }
}
