import { keyBy, mapValues, omit, pick } from "lodash-es"
import { korpRequest } from "../backend/common"
import currentMode from "../corpora/mode"
import { fromKeys } from "../util"
import type { InstanceConfig } from "./instanceConfig.types"
import type { CorpusConfig, Corpus } from "./corpusConfig.types"
import type {
  Attribute,
  CorpusConfigRaw,
  CorpusRaw,
  CustomAttribute,
} from "./corpusConfigRaw.types"

/** The part of internal corpus config that comes from processing the info response. */
type InfoData = Record<string, Pick<Corpus, "info" | "private_struct_attributes">>

export async function loadCorpusConfig(settings: InstanceConfig) {
  const config = await loadRawCorpusConfig(settings)
  const infos = await loadCorpusInfo(Object.keys(config.corpora))
  return transformConfig(config, infos)
}

/** Fetches corpus config from the backend. */
async function loadRawCorpusConfig(settings: InstanceConfig): Promise<CorpusConfigRaw> {
  // The corpora to include are normally given by the mode config, but allow defining it elsewhere (used by Mink)
  const corpusIds = settings.get_corpus_ids ? await settings.get_corpus_ids() : undefined

  const config = await korpRequest("corpus_config", {
    mode: currentMode,
    corpus: corpusIds?.join(",") || undefined,
  })

  return config
}

/** Fetches corpus info (date range etc for each corpus). */
async function loadCorpusInfo(corpusIds: string[]): Promise<InfoData> {
  if (!corpusIds.length) return {}

  const params = { corpus: corpusIds.map((id) => id.toUpperCase()).join(",") }
  const data = await korpRequest("corpus_info", params)

  return fromKeys(corpusIds, (corpusId) => ({
    info: data.corpora[corpusId.toUpperCase()].info,
    private_struct_attributes: data.corpora[corpusId.toUpperCase()].attrs.s.filter(
      (name) => name.indexOf("__") !== -1,
    ),
  }))
}

/** Transform the raw config fetched form backend, to a structure that frontend code can handle. */
export function transformConfig(config: CorpusConfigRaw, infos: InfoData): CorpusConfig {
  // take the backend configuration format for attributes and expand it
  // TODO the internal representation should be changed to a new, more compact one.
  function transformCorpus(corpus: CorpusRaw): Corpus {
    function transformAttributes2<T extends Attribute | CustomAttribute>(
      attrsKey: keyof CorpusConfigRaw["attributes"],
    ): [Record<string, T>, string[]] {
      /** Attribute names, possibly suffixed to distinguish from others with same name */
      const names = corpus[attrsKey]
      const attrs = config.attributes[attrsKey] as Record<string, T>
      if (!names || !attrs) return [{}, []]
      const defs1 = pick(attrs, names)
      const defs = keyBy(defs1, "name")
      // Translate attribute names back to original unsuffixed versions
      const order = names.map((name) => attrs[name].name)
      return [defs, order]
    }

    const [attributes, _attributes_order] = transformAttributes2("pos_attributes")
    const [struct_attributes, _struct_attributes_order] = transformAttributes2("struct_attributes")
    const [custom_attributes, _custom_attributes_order] =
      transformAttributes2<CustomAttribute>("custom_attributes")

    return {
      ...omit(corpus, "pos_attributes", "limited_access"),
      ...infos[corpus.id],
      attributes,
      struct_attributes,
      custom_attributes,
      _attributes_order,
      _struct_attributes_order,
      _custom_attributes_order,
      // TODO Use original structure (sorted, with labels) instead of converting
      context: Object.fromEntries(corpus.context.map((elem) => [elem.value, elem.value])),
      within: Object.fromEntries(corpus.within.map((elem) => [elem.value, elem.value])),
      protected: infos[corpus.id].info.Protected === "true",
    }
  }

  return {
    folders: {}, // Default to empty
    ...omit(config, "pos_attributes", "corpora"),
    corpora: mapValues(config.corpora, transformCorpus),
    modes: config.modes,
    mode: config.modes.find((mode) => mode.mode == currentMode)!,
  }
}
