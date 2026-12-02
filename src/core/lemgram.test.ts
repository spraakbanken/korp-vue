import { expect, test } from "vitest"
import { Lemgram } from "./lemgram"

test("parse standard lemgram", () => {
  const lemgram = Lemgram.parse("bank..nn.1")
  expect(lemgram).toBeDefined()
  expect(lemgram?.id).toBe("bank..nn.1")
  expect(lemgram?.form).toBe("bank")
  expect(lemgram?.pos).toBe("nn")
  expect(lemgram?.index).toBe(1)
  expect(lemgram?.morphology).toBeUndefined()
  expect(lemgram?.start).toBeUndefined()
})

test("parse morphology and start", () => {
  const lemgram = Lemgram.parse("dalinm--bank..nn.1:23")
  expect(lemgram).toBeDefined()
  expect(lemgram?.id).toBe("dalinm--bank..nn.1:23")
  expect(lemgram?.form).toBe("bank")
  expect(lemgram?.pos).toBe("nn")
  expect(lemgram?.index).toBe(1)
  expect(lemgram?.morphology).toBe("dalinm")
  expect(lemgram?.start).toBe(23)
})

test("parse invalid lemgram", () => {
  const lemgram = Lemgram.parse("bank")
  expect(lemgram).toBeUndefined()
})

test("toHtml and toString", () => {
  const lemgram = Lemgram.parse("bank..nn.2")!
  const loc = (key: string) => (key == "pos.nn" ? "noun" : "")
  expect(lemgram.toHtml()).toBe("bank<sup>2</sup> (nn)")
  expect(lemgram.toHtml(loc)).toBe("bank<sup>2</sup> (noun)")
  expect(lemgram.toHtml(loc, true)).toBe("bank<sup>2</sup>")
  expect(lemgram.toString()).toBe("bank² (nn)")
  expect(lemgram.toString(loc)).toBe("bank² (noun)")
})

test("toHtml and toString with index 1", () => {
  const lemgram = Lemgram.parse("bank..nn.1")!
  const loc = (key: string) => (key == "pos.nn" ? "noun" : "")
  expect(lemgram.toHtml()).toBe("bank (nn)")
  expect(lemgram.toHtml(loc)).toBe("bank (noun)")
  expect(lemgram.toHtml(loc, true)).toBe("bank")
  expect(lemgram.toString()).toBe("bank (nn)")
  expect(lemgram.toString(loc)).toBe("bank (noun)")
})
