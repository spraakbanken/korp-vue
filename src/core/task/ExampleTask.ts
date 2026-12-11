import type { ProgressHandler } from "../backend/client.types"
import { ConcordanceEndpoint, type ConcordanceData } from "../backend/endpoints/ConcordanceEndpoint"
import { corpusListing } from "../corpora/corpusListing"
import type { CorpusSet } from "../corpora/CorpusSet"
import { type TypedQuery } from "../search/query"
import { TaskBase } from "./TaskBase"

export class ExampleTask extends TaskBase<ConcordanceData> {
  readonly corpora: CorpusSet
  readonly endpoint = new ConcordanceEndpoint()

  constructor(
    readonly corpusIds: string[],
    readonly queries: TypedQuery[],
    readonly defaultWithin?: string,
    readonly isReadingInit = false,
  ) {
    super()
    this.corpora = corpusListing.pick(corpusIds)
  }

  abort() {
    this.endpoint.abort()
  }

  send(
    page: number,
    limit: number,
    reuseCounts: boolean,
    isReading: boolean,
    onProgress: ProgressHandler,
  ): Promise<ConcordanceData> {
    return this.endpoint.stream(
      {
        corpora: this.corpusIds,
        queries: this.queries,
        display: isReading ? "context" : "kwic",
        page,
        limit,
        reuseCounts,
      },
      onProgress,
    )
  }
}
