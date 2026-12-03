import { describe, expect, test } from "vitest"
import type { CorpusConfigRaw, CorpusRaw } from "./corpusConfigRaw.types"
import { transformConfig } from "./corpusConfig"

describe("transformConfig", () => {
  test("current mode selected", () => {
    const config = createBaseConfig()
    config.modes = [
      { mode: "default", label: "Default" },
      { mode: "other", label: "Other" },
    ]
    const result = transformConfig(config, {})
    expect(result.modes).toHaveLength(2)
    expect(result.mode.label).toBe("Default")
  })

  test("moves attributes", () => {
    const config = createBaseConfig()
    const news = createBaseCorpusConfig("news")
    news.pos_attributes = ["_sense", "_lemma"]
    config.corpora = { news }
    config.attributes.pos_attributes = {
      _lemma: { name: "lemma", label: "Lemma" },
      _sense: { name: "sense", label: "Sense" },
    }
    const info = { news: { info: {}, private_struct_attributes: [] } }
    const result = transformConfig(config, info)
    expect(result.corpora.news.attributes).toEqual({
      lemma: { name: "lemma", label: "Lemma" },
      sense: { name: "sense", label: "Sense" },
    })
    expect(result.corpora.news._attributes_order).toEqual(["sense", "lemma"])
  })

  test.for([["context"], ["within"]] as const)("restructures and sorts %s options", ([key]) => {
    const config = createBaseConfig()
    const news = createBaseCorpusConfig("news")
    news[key] = [{ value: "foobar", label: {} }]
    config.corpora = { news }
    const info = { news: { info: {}, private_struct_attributes: [] } }
    const result = transformConfig(config, info)
    expect(result.corpora.news[key]).toEqual({ foobar: "foobar" })
  })

  test("adds info", () => {
    const config = createBaseConfig()
    config.corpora = { news: createBaseCorpusConfig("news") }
    const info = {
      news: {
        info: { Protected: "true" as const },
        private_struct_attributes: ["author"],
      },
    }
    const result = transformConfig(config, info)
    expect(result.corpora.news.info).toEqual({ Protected: "true" })
    expect(result.corpora.news.private_struct_attributes).toEqual(["author"])
    expect(result.corpora.news.protected).toBe(true)
  })

  test("moves other values", () => {
    const news: CorpusRaw = {
      id: "news",
      title: "News",
      description: "A news corpus",
      attribute_filters: ["author"],
      pos_attributes: ["lemma"],
      struct_attributes: ["author"],
      custom_attributes: ["link"],
      context: [{ value: "sentence", label: {} }],
      within: [{ value: "paragraph", label: {} }],
      deptree: { hidden: true },
      hide: true,
      lang: "en",
      linked_to: ["other"],
      pivot: true,
      reading_mode: { component: "reading" },
    }
    const config = createBaseConfig()
    config.corpora = { news }
    config.attributes = {
      pos_attributes: { lemma: { name: "lemma", label: "Lemma" } },
      struct_attributes: { author: { name: "author", label: "Author" } },
      custom_attributes: { link: { name: "custom", label: "Custom", custom_type: "struct" } },
    }
    const info = { news: { info: {}, private_struct_attributes: [] } }
    const result = transformConfig(config, info)
    expect(result.corpora.news.id).toBe("news")
    expect(result.corpora.news.title).toBe("News")
    expect(result.corpora.news.description).toBe("A news corpus")
    expect(result.corpora.news.attribute_filters).toEqual(["author"])
    expect(result.corpora.news.deptree).toEqual({ hidden: true })
    expect(result.corpora.news.hide).toBe(true)
    expect(result.corpora.news.lang).toBe("en")
    expect(result.corpora.news.linked_to).toEqual(["other"])
    expect(result.corpora.news.pivot).toBe(true)
    expect(result.corpora.news.reading_mode).toEqual({ component: "reading" })
  })
})

function createBaseConfig(): CorpusConfigRaw {
  return {
    attributes: {
      pos_attributes: {},
      struct_attributes: {},
    },
    corpora: {},
    label: "Default mode",
    modes: [],
  }
}

function createBaseCorpusConfig(id: string): CorpusRaw {
  return {
    id,
    title: "",
    context: [],
    pos_attributes: [],
    within: [],
  }
}
