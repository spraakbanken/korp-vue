import { describe, expect, test } from "vitest"
import {
  buildUrl,
  createKeyValueHtml,
  fromKeys,
  goldenOklch,
  numberToSuperscript,
  objectIntersection,
  objectUnion,
  randomString,
  regescape,
  splitFirst,
  splitSuffix,
  toBase64,
  toFormData,
  truncateStr,
  unregescape,
} from "./util"

describe("fromKeys", () => {
  test("string and number keys", () => {
    const result = fromKeys(["x", 1], (k) => `${k}${k}`)
    expect(result).toEqual({ x: "xx", 1: "11" })
  })

  test("empty", () => {
    const result = fromKeys([], (k) => k)
    expect(result).toEqual({})
  })

  test("choose last on collision", () => {
    let i = 0
    const result = fromKeys(["a", "b", "a"], () => ++i)
    expect(result).toEqual({ a: 3, b: 2 })
  })
})

describe("objectIntersection", () => {
  test("intersection of objects", () => {
    const result = objectIntersection([
      { a: 1, b: 2 },
      { b: 3, c: 4 },
      { b: 5, c: 6 },
    ])
    expect(result).toEqual({ b: 5 })
  })

  test("merge children", () => {
    const result = objectIntersection([
      { a: 1, b: { x: 2, y: 3 } },
      { b: { x: 4, z: 5 }, c: 6 },
      { b: { x: 7, y: 8 } },
    ])
    expect(result).toEqual({ b: { x: 7, y: 8, z: 5 } })
  })

  test("empty intersection", () => {
    const result = objectIntersection([{ a: 1 }, { b: 2 }])
    expect(result).toEqual({})
  })

  test("empty input", () => {
    const result = objectIntersection([])
    expect(result).toEqual({})
  })
})

describe("objectUnion", () => {
  test("union of objects", () => {
    const result = objectUnion([
      { a: 1, b: 2 },
      { b: 3, c: 4 },
    ])
    expect(result).toEqual({ a: 1, b: 3, c: 4 })
  })

  test("merge children", () => {
    const result = objectUnion([
      { a: 1, b: { x: 2, y: 3 } },
      { b: { x: 4, z: 5 }, c: 6 },
    ])
    expect(result).toEqual({ a: 1, b: { x: 4, y: 3, z: 5 }, c: 6 })
  })

  test("empty input", () => {
    const result = objectUnion([])
    expect(result).toEqual({})
  })
})

describe("truncateStr", () => {
  test("truncate string", () => {
    const result = truncateStr("Hello, world!", 8)
    expect(result).toBe("Hello, …")
  })

  test("no truncation needed", () => {
    const result = truncateStr("Hello", 10)
    expect(result).toBe("Hello")
  })
})

describe("toBase64", () => {
  test("encode ASCII string like btoa", () => {
    const input = "Hello, world!"
    expect(toBase64(input)).toBe(btoa(input))
  })

  test("encode Unicode string", () => {
    const input = "世界"
    expect(() => btoa(input)).toThrow()
    expect(toBase64(input)).toBe("5LiW55WM")
  })
})

describe("randomString", () => {
  const samples = Array.from({ length: 1000 }, () => randomString())

  test("length", () => {
    for (const s of samples) expect(s).toHaveLength(8)
  })

  test("character set", () => {
    for (const s of samples) expect(s).toMatch(/^[0-9a-z]+$/)
  })
})

describe("numberToSuperscript", () => {
  test("number input", () => {
    expect(numberToSuperscript(42)).toBe("⁴²")
  })

  test("string input", () => {
    expect(numberToSuperscript("0123")).toBe("⁰¹²³")
  })

  test("drop non-digits", () => {
    expect(numberToSuperscript("a -1.2/3")).toBe("¹²³")
  })

  test("empty string", () => {
    expect(numberToSuperscript("")).toBe("")
  })
})

describe("createKeyValueHtml", () => {
  test("creates HTML snippet for key-value pairs", () => {
    const stats = { key1: "value1", key2: "value2" }
    const result = createKeyValueHtml(stats)
    // Order is not guaranteed
    expect(result).toContain("<strong>key1:</strong> value1\n")
    expect(result).toContain("<strong>key2:</strong> value2\n")
    expect(result).toContain("<br />\n")
  })
})

describe("goldenOklch", () => {
  /** Test helper to produce a number of colors */
  function generate(count: number, first?: string) {
    const palette = goldenOklch(first)
    return Array.from({ length: count }, () => palette.next().value)
  }

  test("yields infinite distinct colors", () => {
    const colors = generate(1000)
    const uniqueCount = new Set(colors).size
    expect(uniqueCount).toBe(colors.length)
  })

  test("same starting color yields the same sequence", () => {
    const colors1 = generate(100)
    const colors2 = generate(100)
    expect(colors1).toEqual(colors2)
  })

  test("different starting colors yield different sequences", () => {
    const colors1 = generate(100, "red")
    const colors2 = generate(100, "blue")
    expect(colors1).not.toEqual(colors2)
  })
})

describe("splitFirst", () => {
  test("splits at first occurence", () => {
    expect(splitFirst(":", "a:b:c")).toEqual(["a", "b:c"])
  })

  test("empty tail if separator not found", () => {
    expect(splitFirst(":", "abc")).toEqual(["abc", ""])
  })

  test("empty parts if empty input", () => {
    expect(splitFirst(":", "")).toEqual(["", ""])
  })

  test("long separator", () => {
    expect(splitFirst("::", "foo::bar")).toEqual(["foo", "bar"])
  })
})

describe("splitSuffix", () => {
  test("defaults to undefined suffix", () => {
    expect(splitSuffix("Götaplatsen")).toEqual(["Götaplatsen", ""])
  })

  test.for([
    ["foo:12", ["foo", "12"]],
    ["foo:-12.34", ["foo", "-12.34"]],
    ["foo:12:34", ["foo", "12:34"]],
    ["foo:bar:34", ["foo:bar", "34"]],
    ["foo:bar", ["foo:bar", ""]],
    ["foo:-12,34", ["foo:-12,34", ""]],
    ["foo:1e6", ["foo:1e6", ""]],
  ] as const)("only allows numeric suffix", ([input, expected]) => {
    expect(splitSuffix(input)).toEqual(expected)
  })

  test("returns empty string for empty input", () => {
    expect(splitSuffix("")).toEqual(["", ""])
  })
})

describe("regescape, unregescape", () => {
  const raw = ".*+?^${}()|[]\\"
  const escaped = `\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\`

  test("escapes", () => expect(regescape(raw)).toBe(escaped))

  test("unescapes", () => expect(unregescape(escaped)).toBe(raw))

  test("inverse", () => {
    expect(unregescape(regescape(raw))).toBe(raw)
    expect(regescape(unregescape(escaped))).toBe(escaped)
  })
})

describe("toFormData", () => {
  test("converts object to FormData", () => {
    const obj = { key1: "value1", key2: 42 }
    const formData = toFormData(obj)
    expect(formData.get("key1")).toBe("value1")
    expect(formData.get("key2")).toBe("42")
    expect([...formData.entries()]).toHaveLength(2)
  })
})

describe("buildUrl", () => {
  test("builds URL with query parameters", () => {
    const base = "https://example.com"
    const params = { key1: "value1", key2: 42 }
    const url = buildUrl(base, params)
    expect(url).toBe("https://example.com/?key1=value1&key2=42")
  })
})
