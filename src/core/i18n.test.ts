import { describe, expect, test } from "vitest"
import {
  compareLabels,
  formatDecimals,
  formatFrequency,
  getLang,
  locObj,
  percentage,
  setLang,
} from "./i18n"

describe("setLang, getLang", () => {
  test("setLang updates the current language", () => {
    setLang("en")
    expect(getLang()).toBe("en")
    setLang("fr")
    expect(getLang()).toBe("fr")
  })
})

describe("locObj", () => {
  test("uses current language", () => {
    const translations = { en: "Hello", fr: "Bonjour" }
    setLang("en")
    expect(locObj(translations)).toBe("Hello")
    setLang("fr")
    expect(locObj(translations)).toBe("Bonjour")
  })

  test("prefers given language", () => {
    const translations = { en: "Hello", fr: "Bonjour" }
    setLang("en")
    expect(locObj(translations, "fr")).toBe("Bonjour")
  })

  test("fallback to first if not found", () => {
    expect(locObj({ en: "Hello", fr: "Bonjour" })).toBe("Hello")
    setLang("es")
    expect(locObj({ en: "Hello", fr: "Bonjour" })).toBe("Hello")
  })

  test("empty if no translation", () => {
    setLang("es")
    expect(locObj({})).toBe("")
    expect(locObj(undefined)).toBe("")
    expect(locObj("")).toBe("")
  })

  test("echo string input", () => {
    setLang("en")
    expect(locObj("Bonjour")).toBe("Bonjour")
  })
})

describe("formatFrequency", () => {
  test("formats absolute and relative frequencies", () => {
    setLang("en")
    expect(formatFrequency([1000, 0.5], false)).toBe("1,000")
    expect(formatFrequency([1000, 0.5], true)).toBe("0.5")
  })

  test("prefers given language", () => {
    setLang("en")
    expect(formatFrequency([1000, 0.5], true, "sv")).toBe("0,5")
  })
})

describe("formatDecimals", () => {
  test("formats numbers with given decimal places", () => {
    setLang("en")
    expect(formatDecimals(1.2345, 2)).toBe("1.23")
    expect(formatDecimals(1.2345, 3)).toBe("1.235")
  })

  test("prefers given language", () => {
    setLang("en")
    expect(formatDecimals(1.2345, 2, "sv")).toBe("1,23")
  })
})

describe("percentage", () => {
  test("formats numbers as percentages", () => {
    setLang("en")
    expect(percentage(0.1234)).toBe("12%")
    expect(percentage(0.5678)).toBe("57%")
    setLang("sv")
    expect(percentage(0.1234)).toBe("12 %") // Non-breaking space
  })
})

describe("compareLabels", () => {
  test("sorts items by label", () => {
    setLang("en")
    const items = [{ name: "Banana" }, { name: "Apple" }, { name: "Cherry" }]
    const sorted = [...items].sort(compareLabels((item) => item.name))
    expect(sorted).toEqual([{ name: "Apple" }, { name: "Banana" }, { name: "Cherry" }])
  })

  test("uses current language", () => {
    const items = [{ name: "Äpple" }, { name: "Päron" }, { name: "Banan" }]
    setLang("en")
    const sortedEn = [...items].sort(compareLabels((item: (typeof items)[0]) => item.name))
    expect(sortedEn).toEqual([{ name: "Äpple" }, { name: "Banan" }, { name: "Päron" }])
    setLang("sv")
    const sortedSv = [...items].sort(compareLabels((item: (typeof items)[0]) => item.name))
    expect(sortedSv).toEqual([{ name: "Banan" }, { name: "Päron" }, { name: "Äpple" }])
  })

  test("uses item as label by default", () => {
    setLang("en")
    const items = ["Banana", "Apple", "Cherry"]
    const sorted = [...items].sort(compareLabels())
    expect(sorted).toEqual(["Apple", "Banana", "Cherry"])
  })

  test("sorts numbers naturally", () => {
    const items = [10, 2, 1]
    const sorted = [...items].sort(compareLabels())
    expect(sorted).toEqual([1, 2, 10])
  })
})
