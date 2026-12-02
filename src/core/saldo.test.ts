import { expect, test } from "vitest"
import { Saldo } from "./saldo"

test("parse standard saldo", () => {
  const saldo = Saldo.parse("bank..1")
  expect(saldo).toBeDefined()
  expect(saldo?.id).toBe("bank..1")
  expect(saldo?.form).toBe("bank")
  expect(saldo?.index).toBe(1)
  expect(saldo?.start).toBeUndefined()
})

test("parse start", () => {
  const saldo = Saldo.parse("bank..1:23")
  expect(saldo).toBeDefined()
  expect(saldo?.id).toBe("bank..1:23")
  expect(saldo?.form).toBe("bank")
  expect(saldo?.index).toBe(1)
  expect(saldo?.start).toBe(23)
})

test("parse invalid saldo", () => {
  const saldo = Saldo.parse("bank")
  expect(saldo).toBeUndefined()
})

test("toHtml and toString", () => {
  const saldo = Saldo.parse("bank..2")!
  expect(saldo.toHtml()).toBe("bank<sup>2</sup>")
  expect(saldo.toString()).toBe("bank²")
})

test("toHtml and toString with index 1", () => {
  const saldo = Saldo.parse("bank..1")!
  expect(saldo.toHtml()).toBe("bank")
  expect(saldo.toString()).toBe("bank")
})
