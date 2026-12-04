import { describe, expect, test } from "vitest"
import { CorpusSet, type AttributeOption } from "./CorpusSet"
import type { Corpus } from "../config/corpusConfig.types"
import type { CorpusInfo } from "../backend/types/corpusInfo"
import type { Attribute } from "../config/corpusConfigRaw.types"
import settings from "../config"

describe("get", () => {
  const cs = new CorpusSet([{ id: "corpus1" } as Corpus])

  test("lower-case id", () => expect(cs.get("corpus1")).toEqual({ id: "corpus1" }))

  test("upper-case id", () => expect(cs.get("CORPUS1")).toEqual({ id: "corpus1" }))

  test("non-existing id", () => expect(() => cs.get("corpus2")).toThrow())
})

describe("pick", () => {
  const corpora = [
    { id: "corpus1", struct_attributes: {} } as Corpus,
    { id: "corpus2", struct_attributes: {} } as Corpus,
  ]

  test("existing ids", () => {
    const cs = new CorpusSet(corpora)
    const picked = cs.pick(["corpus1", "corpus2"])
    expect(picked).toBeInstanceOf(CorpusSet)
    expect(picked.corpora).toEqual(corpora)
    // Same corpus objects, not clones
    expect(picked.corpora[0]).toBe(corpora[0])
  })

  test("non-existing id", () => {
    const cs = new CorpusSet(corpora)
    const picked = cs.pick(["corpus1", "corpus3"])
    expect(picked.corpora).toEqual([corpora[0]])
  })

  test("uppercase id", () => {
    const cs = new CorpusSet(corpora)
    const picked = cs.pick(["CORPUS1", "corpus2"])
    expect(picked.corpora).toEqual(corpora)
  })
})

test("getIds", () => {
  const cs = new CorpusSet([{ id: "corpus1" } as Corpus, { id: "corpus2" } as Corpus])
  expect(cs.getIds()).toEqual(["corpus1", "corpus2"])
  expect(cs.getIds(true)).toEqual(["CORPUS1", "CORPUS2"])
})

test("getTokenCount", () => {
  const cs = new CorpusSet([
    { info: { Size: "1000" } as CorpusInfo } as Corpus,
    { info: { Size: "2000" } as CorpusInfo } as Corpus,
    { info: {} } as Corpus,
  ])
  expect(cs.getTokenCount()).toBe(3000)
})

describe("getAttributes(Intersection)", () => {
  const cs = new CorpusSet([
    { attributes: { a: {} } } as unknown as Corpus,
    { attributes: { a: {}, b: {} } } as unknown as Corpus,
  ])

  test("getAttributes", () => expect(cs.getAttributes()).toEqual({ a: {}, b: {} }))

  test("getAttributesIntersection", () => expect(cs.getAttributesIntersection()).toEqual({ a: {} }))
})

describe("getStructAttrs(Intersection)", () => {
  const cs = new CorpusSet([
    {
      struct_attributes: {
        a: { dataset: { one: "one" } },
      },
    },
    {
      struct_attributes: {
        a: { dataset: { two: "two" } },
        b: {},
      },
    },
  ] as unknown as Corpus[])

  test("getStructAttrs", () => {
    // External method initially returns empty
    expect(cs.getStructAttrs()).toEqual({})
    // Test the internal method
    expect(cs._getStructAttrs()).toEqual({
      a: { is_struct_attr: true, dataset: { one: "one", two: "two" } },
      b: { is_struct_attr: true },
    })
    // Trigger update
    cs.updateAttributes()
    // External method now returns same as internal
    expect(cs.getStructAttrs()).toEqual(cs._getStructAttrs())
  })

  test("getStructAttrsIntersection", () =>
    expect(cs.getStructAttrsIntersection()).toEqual({
      a: { is_struct_attr: true, dataset: { one: "one", two: "two" } },
    }))
})

test("getReduceAttrs", () => {
  const cs = new CorpusSet([
    {
      attributes: { a: {} },
      struct_attributes: { b: {} },
    } as unknown as Corpus,
    {
      attributes: { c: { display_type: "hidden" } },
      struct_attributes: { b: {}, d: {} },
    } as unknown as Corpus,
  ])
  cs.updateAttributes()
  expect(Object.keys(cs.getReduceAttrs())).toEqual(["a", "b", "d"])
})

test("partitionAttrs", () => {
  const cs = new CorpusSet([
    {
      attributes: { a: {}, b: {} },
      struct_attributes: { c: {} },
    } as unknown as Corpus,
  ])
  cs.updateAttributes()
  expect(cs.partitionAttrs()).toEqual([["c"], ["a", "b"]])
  expect(cs.partitionAttrs(["a"])).toEqual([[], ["a"]])
})

test("isStruct", () => {
  expect(CorpusSet.isStruct({} as Attribute)).toBe(false)
  expect(CorpusSet.isStruct({ is_struct_attr: true } as Attribute)).toBe(true)
  expect(CorpusSet.isStruct({ is_struct_attr: true, group_by: "group_by" } as Attribute)).toBe(
    false,
  )
})

test("getDefaultFilters", () => {
  const cs = new CorpusSet([
    {
      attributes: { a: { name: "a" } },
      struct_attributes: { b: { name: "b" } },
      attribute_filters: ["b"],
    } as unknown as Corpus,
    {
      struct_attributes: { c: { name: "c" } },
      attribute_filters: ["b", "c"],
    } as unknown as Corpus,
  ])
  cs.updateAttributes()
  expect(cs.getDefaultFilters()).toEqual([{ name: "b", is_struct_attr: true }])
})

test("corpusHasAttrs", () => {
  const cs = new CorpusSet([
    {
      id: "corpus1",
      attributes: { a: {} },
      struct_attributes: { b: {} },
    } as unknown as Corpus,
  ])
  expect(cs.corpusHasAttrs("corpus1", ["a", "b", "word"])).toBe(true)
  expect(cs.corpusHasAttrs("corpus1", ["a", "c"])).toBe(false)
})

test("stringify", () => {
  const cs = new CorpusSet([{ id: "corpus1" }, { id: "corpus2" }] as Corpus[])
  expect(cs.stringify()).toBe("CORPUS1,CORPUS2")
})

test("getWithinKeys", () => {
  const cs = new CorpusSet([
    { within: { sentence: "sentence" } },
    { within: { sentence: "sentence", paragraph: "paragraph" } },
  ] as unknown as Corpus[])
  expect(cs.getWithinKeys()).toEqual(["sentence", "paragraph"])
})

test("getContextParams", () => {
  settings.default_overview_context = "sentence"
  settings.default_reading_context = "text"
  const cs = new CorpusSet([
    { id: "corpus1", context: { sentence: "", paragraph: "", text: "" } },
    { id: "corpus2", context: { sentence: "" } },
    { id: "corpus3", context: { paragraph: "" } },
    { id: "corpus4", context: { text: "" } },
  ] as unknown as Corpus[])

  // If not reading, default to the overview context and override if needed
  const paramsOverview = cs.getContextParams(false)
  expect(paramsOverview.default_context).toBe("sentence")
  expect(paramsOverview.context).toBe("CORPUS3:paragraph,CORPUS4:text")

  // If reading, default to the reading context and override if needed
  const paramsReading = cs.getContextParams(true)
  expect(paramsReading.default_context).toBe("text")
  expect(paramsReading.context).toBe("CORPUS2:sentence,CORPUS3:paragraph")
})

test("getWithinParam", () => {
  const cs = new CorpusSet([
    { id: "corpus1", within: { sentence: "" } },
    { id: "corpus2", within: { sentence: "", paragraph: "" } },
  ] as unknown as Corpus[])
  // Override for corpora not matching the default
  expect(cs.getWithinParam()).toBe("CORPUS1:sentence,CORPUS2:sentence")
  expect(cs.getWithinParam("text")).toBe("CORPUS1:sentence,CORPUS2:sentence")
  expect(cs.getWithinParam("paragraph")).toBe("CORPUS1:sentence")
  expect(cs.getWithinParam("sentence")).toBe(undefined)
})

describe("getCommonWithins", () => {
  test("intersection", () => {
    const cs = new CorpusSet([
      { within: { sentence: "" } },
      { within: { sentence: "", paragraph: "" } },
    ] as unknown as Corpus[])
    expect(cs.getCommonWithins()).toEqual({ sentence: "" })
  })

  test("ignore numbered", () => {
    const cs = new CorpusSet([
      { within: { sentence: "", "5 sentence": "" } },
      { within: { sentence: "", "5 sentence": "", paragraph: "" } },
    ] as unknown as Corpus[])
    expect(cs.getCommonWithins()).toEqual({ sentence: "" })
  })

  test("default to sentence", () => {
    expect(new CorpusSet([]).getCommonWithins()).toEqual({ sentence: "sentence" })

    const cs = new CorpusSet([
      { within: { sentence: "" } },
      { within: { paragraph: "" } },
    ] as unknown as Corpus[])
    expect(cs.getCommonWithins()).toEqual({ sentence: "sentence" })
  })
})

test("buildShowParams", () => {
  const cs = new CorpusSet([
    { attributes: {}, struct_attributes: {}, within: { "3 paragraph": "" } },
    { attributes: { lemma: {} }, struct_attributes: {}, within: {} },
    { attributes: { lemma: {} }, struct_attributes: { author: {} }, within: {} },
  ] as unknown as Corpus[])
  const params = cs.buildShowParams()
  expect(params.show).toBe("sentence,paragraph,lemma")
  expect(params.show_struct).toBe("author")

  cs.corpora[0].reading_mode = true
  expect(cs.buildShowParams().show_struct).toBe("text__id,author")
})

describe("getAttributeGroups", () => {
  const cs = new CorpusSet([
    {
      id: "corpus1",
      attributes: { b: { name: "b", label: "B" }, a: { name: "a", label: "A" } },
      struct_attributes: { c: { name: "c", label: "C" } },
    },
    {
      id: "corpus2",
      attributes: {
        b: { name: "b", label: "B", display_type: "hidden" },
        a: { name: "a", label: "A" },
        d: { name: "d", label: "D" },
      },
      struct_attributes: { c: { name: "c", label: "C" }, e: { name: "e", label: "E" } },
    },
  ] as unknown as Corpus[])
  cs.updateAttributes()

  test("union", () => {
    const options = cs.getAttributeGroups("union", "union")
    // Sorts within group, skips hidden, adds word
    expect(options.map((o) => o.name)).toEqual(["word", "a", "d", "c", "e"])
  })

  // No need to check union+intersection or intersection+union, as the params don't affect each other
  test("intersection", () => {
    const options = cs.getAttributeGroups("intersection", "intersection")
    expect(options.map((o) => o.name)).toEqual(["word", "a", "c"])
  })

  test("getAttributeGroupsExtended", () => {
    cs.corpora[0].attributes.a.hide_extended = true
    const options = cs.getAttributeGroupsExtended()
    expect(options.map((o) => o.name)).toEqual(["word", "d", "c", "e"])
  })

  test("getAttributeGroupsCompare", () => {
    cs.corpora[0].struct_attributes.c.hide_compare = true
    const options = cs.getAttributeGroupsCompare()
    expect(options.map((o) => o.name)).toEqual(["word", "a"])
  })

  test("getAttributeGroupsStatistics", () => {
    cs.corpora[0].attributes.a.hide_statistics = true
    const union = cs.getAttributeGroupsStatistics()
    expect(union.map((o) => o.name)).toEqual(["word", "d", "c", "e"])

    settings.reduce_word_attribute_selector = "intersection"
    settings.reduce_struct_attribute_selector = "intersection"
    const intersection = cs.getAttributeGroupsStatistics()
    expect(intersection.map((o) => o.name)).toEqual(["word", "c"])
  })
})

test("getUnsupportedCorpora", () => {
  const corpora = [
    { id: "corpus1", struct_attributes: {} },
    { id: "corpus2", struct_attributes: {} },
    { id: "corpus3", struct_attributes: {} },
  ] as Corpus[]
  const cs = new CorpusSet(corpora)
  const unsupported = cs.getUnsupportedCorpora([
    { unsupported: ["corpus1"] },
    { unsupported: ["corpus1", "corpus2"] },
  ] as AttributeOption[])
  expect(unsupported.getIds()).toEqual(["corpus1", "corpus2"])
})

test("getMorphologies", () => {
  const cs = new CorpusSet([{ morphology: "foo" }, { morphology: "foo|bar" }, {}] as Corpus[])
  expect(cs.getMorphologies()).toEqual(["foo", "bar"])
})
