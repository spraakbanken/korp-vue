import type { Labeled, LangString } from "@/core/model/locale"
import type { Attribute } from "./corpusConfigRaw.types"
import type { Store } from "../model/store"
import type { OperatorKorp } from "../cqp/cqp.types"

/** Frontend settings as can be loaded from configuration directory. */
export type InstanceConfig = {
  autocomplete?: boolean
  backendURLMaxLength: number
  common_struct_types?: Record<string, Attribute>
  corpus_info_link?: {
    url_template: string
    label: LangString
  }
  cqp_prio: string[]
  default_options: Record<string, OperatorKorp>
  default_language: string
  default_overview_context: string
  default_reading_context: string
  default_within?: Record<string, string>
  description?: LangString
  frontpage?: {
    corpus_updates?: boolean
    examples?: SearchExample[]
  }
  get_corpus_ids?: () => Promise<string[]>
  group_statistics: string[]
  has_timespan: boolean
  hits_per_page_values: number[]
  hits_per_page_default: number
  input_case_insensitive_default?: boolean
  korp_backend_url: string
  languages: Labeled[]
  map_center?: { lat: number; lng: number; zoom: number }
  map_enabled?: boolean
  matomo?: {
    url?: string
    site?: number
  } & {
    [mode: string]: { url?: string; site?: number }
  }
  navigation?: {
    help_links?: NavigationLink[]
    links?: NavigationLink[]
  }
  news_url?: string
  query_languages: Record<string, QueryLanguage>
  reduce_word_attribute_selector: "union" | "intersection"
  reduce_struct_attribute_selector: "union" | "intersection"
  statistics?: boolean
  statistics_case_insensitive_default?: boolean
  statistics_limit?: number
  visible_modes: number
  word_label: Record<string, string>
  word_picture?: boolean
  word_picture_tagset?: Record<string, string>
  word_picture_conf?: Record<string, WordPictureDef[]>
}

export type NavigationLink = {
  label: LangString
  title?: LangString
  url: LangString
  external?: boolean
}

export type SearchExample = {
  label: LangString
  hint?: LangString
  params: Partial<Store>
}

export type QueryLanguage = {
  label: LangString
  help?: LangString
  defaultValue?: string
  example?: {
    query: LangString
    description?: LangString
  }
  links: { label: LangString; url: LangString }[]
}

export type WordPictureDef = (WordPictureDefItem | "_")[]
export type WordPictureDefItem = {
  rel: string
  alt_label?: string
  color?: string
  field_reverse?: boolean
}
