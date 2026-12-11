import { expandCqp } from "@/core/cqp/cqp"

export type TypedQuery = {
  language: string
  query: string
}

export type QueryParams = { cqp: string[] } | { query: string[]; query_language: string[] }
export type QueryParamsUnknown = { cqp?: string[]; query?: string[]; query_language?: string[] }

export const typeAsCqp = (query: string): TypedQuery => ({ language: "cqp", query })

/** Format `query` and `query_language` parameters for Korp API requests */
export function buildQueryParams(typedQueries: TypedQuery[]): QueryParams {
  const languages = typedQueries.map(({ language }) => language)
  const queries = typedQueries.map(({ query }) => query)

  // If all queries are CQP, return as cqp param
  if (languages.every((l) => l == "cqp")) return { cqp: queries.map(expandCqp) }

  // If all queries are in the same language, return with single language param
  if (languages.every((l) => l == languages[0]))
    return { query_language: [languages[0]], query: queries }

  return {
    // Expand CQP queries
    query: typedQueries.map(({ language, query }) =>
      language == "cqp" ? expandCqp(query) : query,
    ),
    query_language: languages,
  }
}

/** Restore list of query objects from Korp API parameters */
export function fromQueryParams(params: QueryParamsUnknown): TypedQuery[] | undefined {
  const { cqp, query, query_language } = params
  if (cqp) return cqp.map((q) => typeAsCqp(q))
  if (query && query_language)
    return query.map((query, i) => ({ language: query_language[i] || query_language[0], query }))
  return undefined
}
