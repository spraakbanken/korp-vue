import { describe, expect, test } from "vitest"
import { formatWordOrLemgram, WordPicture } from "./wordpic"
import settings from "./config"

describe("WordPicture", () => {
  // Set wordpic config
  settings.word_picture_conf = {
    noun: [["_", { rel: "subject", field_reverse: true }]],
  }
  settings.word_picture_tagset = {
    noun: "nn",
    subject: "ss",
  }

  // Some sample relations data
  const relations = [
    {
      head: "sprattla..vb.1",
      headpos: "VB",
      rel: "SS",
      dep: "fisk",
      deppos: "NN",
      depextra: "",
      freq: 5,
      mi: 43.5465470125803,
      source: ["POETER:12464407"],
    },
    {
      head: "simma..vb.1",
      headpos: "VB",
      rel: "SS",
      dep: "fisk",
      deppos: "NN",
      depextra: "",
      freq: 7,
      mi: 41.7701449847092,
      source: ["POETER:301859"],
    },
  ]

  test("getColumnId unique", () => {
    const poss = ["NN", "VB"]
    const rels = ["SS", "OO"]
    const revs = [true, false]
    const ids = poss.flatMap((pos) =>
      rels.flatMap((rel) => revs.map((rev) => WordPicture.getColumnId(pos, rel, rev))),
    )
    const uniqueCount = new Set(ids).size
    expect(uniqueCount).toBe(ids.length)
  })

  test("WordPicture", () => {
    const wordpic = new WordPicture("fisk", "word", relations)
    // One relations column
    expect(Object.values(wordpic.items)).toHaveLength(1)
    expect(wordpic.headings).toEqual([{ word: "fisk", pos: "NN" }])
    // Two items in the column
    expect(Object.values(wordpic.items)[0]).toHaveLength(2)
    const column = wordpic.data[0].tables[0].columnsAfter[0]
    expect(column.rel).toBe("SS")
    expect(column.rows).toHaveLength(2)
    // Check an item
    expect(column.rows[0].head).toBe("sprattla..vb.1")

    const csvData = [...wordpic.generateCsv()]
    expect(csvData).toEqual([
      ["head", "headpos", "dep", "deppos", "rel", "depextra", "freq", "mi"],
      ["sprattla..vb.1", "VB", "fisk", "NN", "SS", "", "5", "43.5465470125803"],
      ["simma..vb.1", "VB", "fisk", "NN", "SS", "", "7", "41.7701449847092"],
    ])
  })
})

describe("formatWordOrLemgram", () => {
  const loc = (key: string) => (key == "pos.nn" ? "noun" : "")

  test("lemgram", () => {
    const newLocal = formatWordOrLemgram("bank..nn.2", "foo", loc)
    expect(newLocal).toBe("bank<sup>2</sup>")
  })

  test("lemgram with pos", () => {
    const result = formatWordOrLemgram("bank..nn.2", "foo", loc, true)
    expect(result).toBe("bank<sup>2</sup> (noun)")
  })

  test("word", () => {
    const result = formatWordOrLemgram("bank", "foo", loc)
    expect(result).toBe("bank")
  })

  test("word with pos", () => {
    const result = formatWordOrLemgram("bank", "nn", loc, true)
    expect(result).toBe("bank (noun)")
  })
})
