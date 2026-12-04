import { describe, expect, test } from "vitest"
import {
  filterCorporaOnCredentials,
  getAllCorporaInFolders,
  getCorpora,
  getSizeInfo,
  initCorpusStructure,
  makeLink,
  recalcFolderStatus,
  updateLimitedAccess,
  type ChooserFolder,
  type ChooserFolderSub,
} from "./corpora"
import type { Corpus } from "../config/corpusConfig.types"
import settings from "../config"
import type { Folder } from "../config/corpusConfigRaw.types"

test("initCorpusStructure", () => {
  const corpora = [
    {
      id: "news1",
      info: { Size: "1000", Sentences: "100" },
      selected: true,
    },
    {
      id: "news2",
      info: { Size: "2000", Sentences: "200" },
    },
    {
      id: "books",
      info: { Size: "3000", Sentences: "300" },
    },
  ]

  settings.folders = {
    news: { title: "News", corpora: ["news1", "news2"] },
  }

  const result = initCorpusStructure(corpora as Corpus[])
  expect(result).toMatchObject({
    isRoot: true,
    corpora: [{ id: "books" }],
    numberOfChildren: 3,
    tokens: 6000,
    sentences: 600,
    subFolders: [
      {
        id: "news",
        title: "News",
        numberOfChildren: 2,
        tokens: 3000,
        sentences: 300,
        corpora: [{ id: "news1" }, { id: "news2" }],
        selected: "some",
      },
    ],
  })
})

test("getCorpora", () => {
  const folder = {
    corpora: [{ id: "corpus1" }],
    subFolders: [
      {
        corpora: [{ id: "corpus2" }],
        subFolders: [
          {
            corpora: [{ id: "corpus3" }],
            subFolders: [],
          },
        ],
      },
    ],
  }

  // @ts-expect-error Partial test input
  expect(getCorpora(folder as ChooserFolder)).toEqual(["corpus3", "corpus2", "corpus1"])
})

describe("getAllCorporaInFolders", () => {
  const level: Record<string, Folder> = {
    news: {
      title: "News",
      corpora: ["news1", "news2"],
      subfolders: {
        local: {
          title: "Local",
          corpora: ["local1"],
        },
      },
    },
    books: {
      title: "Books",
      corpora: ["books1"],
    },
  }

  test("finds corpus", () => expect(getAllCorporaInFolders(level, "books1")).toEqual(["books1"]))

  test("resolves top folder", () =>
    expect(getAllCorporaInFolders(level, "news")).toEqual(["local1", "news1", "news2"]))

  test("resolves subfolder", () =>
    expect(getAllCorporaInFolders(level, "news.local")).toEqual(["local1"]))

  test("leaves unknown id in place for GUI to handle", () => {
    expect(getAllCorporaInFolders(level, "missing")).toEqual(["missing"])
    expect(getAllCorporaInFolders(level, "missing.folder")).toEqual(["missing.folder"])
    expect(getAllCorporaInFolders(level, "news.missing")).toEqual(["missing"])
  })
})

describe("updateLimitedAccess", () => {
  const getFolder = () => ({
    corpora: [],
    subFolders: [
      {
        corpora: [
          { id: "corpus1", protected: true },
          { id: "corpus2", protected: true },
        ],
        subFolders: [],
      },
    ],
  })

  test("no credentials", () => {
    // @ts-expect-error Partial test input
    const folder = getFolder() as ChooserFolder
    const result = updateLimitedAccess(folder)
    // Mark root folder as limited
    expect(result).toBe(true)
    // Block access to each corpus
    expect(folder.subFolders[0].corpora[0].userHasAccess).toBe(false)
    expect(folder.subFolders[0].corpora[1].userHasAccess).toBe(false)
    // Mark folder as limited
    expect(folder.subFolders[0].limited_access).toBe(true)
  })

  test("with credentials", () => {
    // @ts-expect-error Partial test input
    const folder = getFolder() as ChooserFolder
    const result = updateLimitedAccess(folder, ["CORPUS1"])
    // Mark root folder as non-limited
    expect(result).toBe(false)
    // Allow access to the authorized corpus
    expect(folder.subFolders[0].corpora[0].userHasAccess).toBe(true)
    expect(folder.subFolders[0].corpora[1].userHasAccess).toBe(false)
    // Mark folder as non-limited
    expect(folder.subFolders[0].limited_access).toBe(false)
  })
})

test("filterCorporaOnCredentials", () => {
  const corpora = [
    { id: "corpus1", protected: true },
    { id: "corpus2", protected: true },
    { id: "corpus3", selected: true },
  ]
  // @ts-expect-error Partial test input
  settings.corpora = corpora

  const result = filterCorporaOnCredentials(["corpus1", "corpus2"], ["CORPUS1"])
  expect(result).toEqual(["corpus1"])
  // Successfully selects authorized corpus
  expect(corpora[0].selected).toBe(true)
  // Does not select unauthorized corpus
  expect(corpora[1].selected).toBe(false)
  // Deselects corpora that are not in the list
  expect(corpora[2].selected).toBe(false)
})

test("recalcFolderStatus", () => {
  // @ts-expect-error Partial test input
  const folder = {
    subFolders: [
      {
        subFolders: [],
        corpora: [{ selected: true }],
      },
      {
        subFolders: [],
        corpora: [{ selected: false }],
      },
    ],
    corpora: [],
  } as ChooserFolderSub
  recalcFolderStatus(folder)
  expect(folder.subFolders[0].selected).toBe("all")
  expect(folder.subFolders[1].selected).toBe("none")
  expect(folder.selected).toBe("some")
})

test("getSizeInfo", () => {
  const corpora = {
    corpus1: { lang: "en", tokens: 1000, sentences: 100, linked_to: ["corpus2"] },
    // Size info of linked corpora is unprocessed because they're hidden
    corpus2: { lang: "fr", info: { Size: 2000, Sentences: 200 } },
  }
  // @ts-expect-error Partial test input
  settings.corpora = corpora
  expect(getSizeInfo(settings.corpora.corpus1)).toEqual([
    { lang: "en", tokens: 1000, sentences: 100 },
    { lang: "fr", tokens: 2000, sentences: 200 },
  ])
})

test("makeLink", () => {
  settings.corpus_info_link = undefined
  expect(makeLink("corpus1")).toBeUndefined()

  settings.corpus_info_link = {
    url_template: "https://example.com/corpus/%s",
    label: "Read more",
  }

  expect(makeLink("corpus1")).toEqual({
    url: "https://example.com/corpus/corpus1",
    label: "Read more",
  })

  expect(makeLink("corpus1-en")).toEqual({
    url: "https://example.com/corpus/corpus1-en",
    label: "Read more",
  })

  settings.parallel = true
  expect(makeLink("corpus1-en")).toEqual({
    url: "https://example.com/corpus/corpus1",
    label: "Read more",
  })
})
