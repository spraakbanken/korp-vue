import { expect, describe, test } from 'vitest'
import { buildSimpleWordCqp, buildSimpleLemgramCqp } from './simple'
import type { CqpToken } from '../cqp/cqp.types'
import { isCqpToken } from '../cqp/cqp.types'

describe('Testing correct CQP syntax for words', () => {
    test('one word', () => {
        const singleWord = (buildSimpleWordCqp("böcker")[0] as CqpToken).and_block[0][0]
        expect(singleWord).toHaveProperty('val', 'böcker')
    })

    test('multiple words', () => {
        const firstWord = (buildSimpleWordCqp("flera böcker")[0] as CqpToken).and_block[0][0]
        const secondWord = (buildSimpleWordCqp("flera böcker")[1] as CqpToken).and_block[0][0]
        const multipleWords = (buildSimpleWordCqp("ett test av flera ord i följd")) as CqpToken[]
        expect(firstWord).toHaveProperty("val", "flera")
        expect(secondWord).toHaveProperty("val", "böcker")
        expect(multipleWords.length).toBe(7)
    })

    test('prefix', () => {
        const prefix = (buildSimpleWordCqp("miss", true)[0] as CqpToken).and_block[0][0]
        expect(prefix).toHaveProperty("val", "miss.*")
    })

    test('suffix', () => {
        const suffix = (buildSimpleWordCqp("er", false, true)[0] as CqpToken).and_block[0][0]
        expect(suffix).toHaveProperty("val", ".*er")
    })

    test('prefix and suffix', () => {
        const prefixAndSuffix = (buildSimpleWordCqp("bok", true, true)[0] as CqpToken).and_block[0][0]
        expect(prefixAndSuffix).toHaveProperty("val", ".*bok.*")
    })

    test('ignore case', () => {
        const ignoreCase = (buildSimpleWordCqp("MASSA", false, false, true)[0] as CqpToken).and_block[0][0]
        expect(ignoreCase).toHaveProperty("flags")
        expect(ignoreCase.flags).toHaveProperty("c", true)
    })

    test('regescape', () => {
        const regescape = (buildSimpleWordCqp("många.")[0] as CqpToken).and_block[0][0]
        expect(regescape.val).toContain('\.')
    })

    test('equals', () => {
        const singleWord = (buildSimpleWordCqp("böcker")[0] as CqpToken).and_block[0][0]
        expect(singleWord).toHaveProperty('op', '=')
    })
    
    // TODO: Add an 'is not' test. As 'is not' is specified through dropdowns in the extended menu, how is this passed through just input?
    // test('is not', () => {
    //     const singleWord = (buildSimpleWordCqp("böcker")[0] as CqpToken).and_block[0][0]
    //     expect(singleWord).toHaveProperty('op', '!=')
    // })
})

describe('Lemgram CQP syntax', () => {
    test('incorrect query', () => {
        const wrongQuery = (buildSimpleLemgramCqp("böcker")[0] as CqpToken)
        expect(wrongQuery).toThrow
    })
    
    test('nn1 lemgram query', () => {
        // const nn1Lemgram = (buildSimpleLemgramCqp('lex contains "bok\.\.nn\.1"')[0] as CqpToken).and_block[0][0]
        // expect(nn1Lemgram).toHaveProperty("val", 'lex contains ""bok\\.\\.nn\\.1""')
        const nn1Lemgram = (buildSimpleLemgramCqp('bok\.\.nn\.1')[0] as CqpToken).and_block[0][0]
        expect(nn1Lemgram).toHaveProperty("val", 'bok\\.\\.nn\\.1')
    })

    test('nn2 lemgram query', () => {
        const nn2Lemgram = (buildSimpleLemgramCqp('bok\.\.nn\.2')[0] as CqpToken).and_block[0][0]
        expect(nn2Lemgram).toHaveProperty("val", 'bok\\.\\.nn\\.2')
    })

    test('prefix', () => {
        const prefix = (buildSimpleLemgramCqp('bok\.\.nn\.1', true)[0] as CqpToken).and_block[0]
        expect(prefix[0]).toMatchObject({
            "type": "lex",
            "val": 'bok\\.\\.nn\\.1'
        })
        expect(prefix[1]).toMatchObject({
            "type": "complemgram",
            "val": 'bok\\.\\.nn\\.1\\+.*'
        })
    })

    test('suffix', () => {
        // TODO: Test for incorrectly flagged prefixes, or unnecessary, as these will be caught in frontend?
        const suffix = (buildSimpleLemgramCqp('bok\.\.nn\.1', false, true)[0] as CqpToken).and_block[0]
        expect(suffix[0]).toMatchObject({
            "type": "lex",
            "val": 'bok\\.\\.nn\\.1'
        })
        expect(suffix[1]).toMatchObject({
            "type": "complemgram",
            "val": '.*\\+bok\\.\\.nn\\.1:.*'
        })
    })
    
    test('prefix and suffix', () => {
        const prefixAndSuffix = (buildSimpleLemgramCqp('bok\.\.nn\.1', true, true)[0] as CqpToken).and_block[0]
        expect(prefixAndSuffix[0]).toMatchObject({
            "type": "lex",
            "val": 'bok\\.\\.nn\\.1'
        })
        expect(prefixAndSuffix[1]).toMatchObject({
            "type": "complemgram",
            "val": 'bok\\.\\.nn\\.1\\+.*'
        })
        expect(prefixAndSuffix[2]).toMatchObject({
            "type": "complemgram",
            "val": '.*\\+bok\\.\\.nn\\.1:.*'
        })
    })
})