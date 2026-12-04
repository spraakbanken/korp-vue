import { describe, expect, test } from "vitest"
import settings, {
  getConfigurable,
  getWordPictureConfig,
  normalizeDataset,
  normalizeDefinition,
  prefixAttr,
  resolveInstanceConfig,
  unprefixAttr,
} from "."

describe("resolveInstanceConfig", () => {
  // @ts-expect-error: skipping most required props just for testing (url still needed for function logic)
  const configBase: InstanceConfig = { korp_backend_url: "https://example.com/" }

  test("keeps provided value", () => {
    const result = resolveInstanceConfig({ ...configBase, hits_per_page_values: [10, 100] })
    expect(result.hits_per_page_values).toEqual([10, 100])
  })

  test("sets default value", () => {
    const result = resolveInstanceConfig(configBase)
    expect(result.hits_per_page_values).toEqual([25, 50, 75, 100])
  })

  test("requires valid API URL", () => {
    expect(() =>
      resolveInstanceConfig({ ...configBase, korp_backend_url: "ftp://example.com" }),
    ).toThrow()
  })

  test("trims API URL", () => {
    const result = resolveInstanceConfig({
      ...configBase,
      korp_backend_url: "  https://example.com/api/  ",
    })
    expect(result.korp_backend_url).toBe("https://example.com/api")
  })

  test("merges mode-specific Matomo settings", () => {
    const result = resolveInstanceConfig({
      ...configBase,
      matomo: {
        url: "https://example.com/matomo",
        site: 1,
        test: { url: "https://example.com/testmode", site: 2 },
      },
    })
    expect(result.matomo).toMatchObject({
      url: "https://example.com/testmode",
      site: 2,
    })
  })

  test("sets valid hpp default", () => {
    const result1 = resolveInstanceConfig({ ...configBase, hits_per_page_values: undefined })
    expect(result1.hits_per_page_default).toBe(25)

    const result2 = resolveInstanceConfig({ ...configBase, hits_per_page_values: [10, 100] })
    expect(result2.hits_per_page_default).toBe(10)
  })
})

test("normalizeDefinition", () => {
  expect(normalizeDefinition("foo")).toEqual({ name: "foo", options: {} })

  expect(normalizeDefinition({ name: "foo", options: { bar: 1 } })).toEqual({
    name: "foo",
    options: { bar: 1 },
  })
})

test("getConfigurable", () => {
  const registry = {
    foo: "foo",
    bar: (options: Record<string, unknown>) => `bar:${options.baz}`,
  }

  expect(getConfigurable(registry, "foo")).toBe("foo")
  expect(getConfigurable(registry, { name: "bar", options: { baz: 42 } })).toBe("bar:42")
  expect(getConfigurable(registry, "baz")).toBeUndefined()
  expect(getConfigurable(registry, { name: "baz", options: {} })).toBeUndefined()
})

test("getWordPictureConfig", () => {
  Object.assign(settings, {
    word_picture_tagset: {
      verb: "vb",
      subject: "ss",
    },
    word_picture_conf: {
      verb: [[{ rel: "subject" }, "_"]],
    },
  })
  expect(getWordPictureConfig()).toEqual({ VB: [[{ rel: "SS" }, "_"]] })
})

test("normalizeDataset", () => {
  expect(normalizeDataset(["NN", "VB"])).toEqual({ NN: "NN", VB: "VB" })
  expect(normalizeDataset({ NN: "Noun", VB: "Verb" })).toEqual({ NN: "Noun", VB: "Verb" })
})

test("prefixAttr", () => {
  expect(prefixAttr({ name: "lemma", label: "Lemma" })).toBe("lemma")
  expect(prefixAttr({ name: "author", label: "Author", is_struct_attr: true })).toBe("_.author")
})

test("unprefixAttr", () => {
  expect(unprefixAttr("_.foo")).toBe("foo")
  expect(unprefixAttr("foo")).toBe("foo")
})
