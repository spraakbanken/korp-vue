import { compact } from "lodash-es"
import type { MarkerGroup, MarkerQueryData, Point } from "../statistics/map"
import { TaskBase } from "./TaskBase"
import { corpusListing } from "../corpora/corpusListing"
import { backendStream } from "../backend/client"
import type { FrequencyRow, FrequencyStatistics } from "../backend/korp-api"
import type { ClientParams, ProgressHandler } from "../backend/client.types"
import type { WithRequired } from "../util"
import { buildQueryParams, type TypedQuery } from "../search/query"

type MapFrequencyStatistics = WithRequired<FrequencyStatistics, "combined"> & {
  rows: WithRequired<FrequencyRow, "combined">[]
}

export type MapAttribute = { label: string; corpora: string[] }

export type MapSeries = {
  label: string
  cqp?: string
  points: Point[]
}

export class MapTask extends TaskBase<MapSeries[]> {
  data: MapSeries[] | undefined

  constructor(
    readonly query: TypedQuery,
    readonly cqpExprs: Record<string, string>,
    readonly label: string,
    readonly corpora: string[],
    readonly within?: string,
    readonly relative?: boolean,
  ) {
    super()
  }

  async send(onProgress?: ProgressHandler): Promise<MapSeries[]> {
    const cl = corpusListing.pick(this.corpora)
    const within = cl.getWithinParam(this.within)

    const params: ClientParams<"/frequencies"> = {
      group_by_struct: [this.label],
      ...buildQueryParams([this.query]),
      corpora: this.corpora,
      include_combined: true,
      include_per_corpus: false,
      limit: 0,
      split: [this.label],
      relative_to_struct: this.relative ? [this.label] : undefined,
      default_within: this.within,
      subcqp: Object.keys(this.cqpExprs),
      within,
    }

    const abortSignal = this.getAbortSignal()
    const data = await backendStream("/frequencies", params, onProgress, undefined, { abortSignal })
    const results = data.results as MapFrequencyStatistics[]

    // If multiple series, ignore the totals.
    if (data.results.length > 1) results.shift()

    this.data = results.map((res) => ({
      // The totals row has no `cqp` property.
      label: res.cqp ? this.cqpExprs[res.cqp]! : "Σ",
      cqp: res.cqp,
      points: compact(res.rows.map(this.getPoint)),
    }))

    return this.data
  }

  hasData(): boolean {
    return !!this.data?.some((series) => series.points.length > 0)
  }

  getPoint(row: MapFrequencyStatistics["rows"][0]): Point | undefined {
    const value = Object.values(row.value)[0]?.[0]
    if (!value) return
    const [name, countryCode, lat, lng] = value.split(";") as [string, string, string, string]
    return {
      name,
      countryCode,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      abs: row.combined.absolute,
      rel: row.combined.relative,
    }
  }

  getMarkerGroups(newColor: () => string): Record<string, MarkerGroup> {
    const groups = Object.fromEntries(
      this.data!.map((series, idx) => {
        const markers = Object.fromEntries(
          series.points.map((point, pointIdx) => {
            // Include point index in the key, so that multiple
            // places with the same name but different coordinates
            // each get their own markers
            const id = [point.name.replace(/-/g, ""), pointIdx.toString(), idx].join(":")
            const marker = {
              lat: point.lat,
              lng: point.lng,
              queryData: <MarkerQueryData>{
                query: this.query,
                subCqp: series.cqp,
                label: this.label,
                corpora: this.corpora,
                within: this.within,
              },
              label: series.label,
              point,
            }
            return [id, marker]
          }),
        )

        const group = {
          selected: true,
          order: idx,
          color: newColor(),
          markers,
        }
        return [series.label, group]
      }),
    )
    return groups
  }
}
