import { describe, expect, test } from "vitest"
import { createAttrCondition, getDatasetOptions, stringifyValue } from "./attribute"

describe("createAttrCondition", () => {
  const attr = { name: "lemma", label: "Lemma" }

  test("single positional attribute", () => {
    const positional = createAttrCondition(attr, "fish")
    expect(positional.type).toBe("lemma")
    expect(positional.op).toBe("=")
  })

  test("structural attribute", () => {
    const structural = createAttrCondition({ ...attr, is_struct_attr: true }, "fish")
    expect(structural.type).toBe("_.lemma")
  })

  test("set attribute", () => {
    const setAttr = createAttrCondition({ ...attr, type: "set" }, "fish")
    expect(setAttr.op).toBe("contains")
  })

  test("regex is escaped", () => {
    const condition = createAttrCondition(attr, "f.*sh")
    expect(condition.val).toBe("f\\.\\*sh")
  })
})

describe("getDatasetOptions", () => {
  const baseAttr = { name: "pos", label: "Part of Speech" }

  test("list of keys", () => {
    const attr = { ...baseAttr, dataset: ["b", "a", "c"] }
    const options = getDatasetOptions(attr)
    expect(options).toEqual([
      ["a", "a"],
      ["b", "b"],
      ["c", "c"],
    ])
  })

  test("translated list of keys", () => {
    const attr = {
      ...baseAttr,
      dataset: ["b", "a", "c"],
      translation: { a: { en: "Apple" }, c: { en: "Cherry" }, b: { en: "Banana" } },
    }
    const options = getDatasetOptions(attr)
    expect(options).toEqual([
      ["a", "Apple"],
      ["b", "Banana"],
      ["c", "Cherry"],
    ])
  })

  test("map of keys to plain strings", () => {
    const attr = { ...baseAttr, dataset: { 0: "No", 1: "Yes" } }
    const options = getDatasetOptions(attr)
    expect(options).toEqual([
      ["0", "No"],
      ["1", "Yes"],
    ])
  })

  test("empty", () => {
    const options = getDatasetOptions(baseAttr)
    expect(options).toEqual([])
  })
})

describe("stringifyValue", () => {
  test("escapes HTML", () => {
    const result = stringifyValue("<script>alert('xss')</script>")
    expect(result).toBe("&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;")
  })

  test("removes score suffix", () => {
    expect(stringifyValue("word:0.95")).toBe("word:0.95")
    expect(stringifyValue("word:0.95", true)).toBe("word")
  })

  test("looks up translation if provided", () => {
    const translation = { hello: { en: "Hello" } }
    const result = stringifyValue("hello", false, translation)
    expect(result).toBe("Hello")
  })
})
