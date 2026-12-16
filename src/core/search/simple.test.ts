import { expect, describe, test } from 'vitest'
import { buildSimpleWordCqp } from './simple'
import type { CqpToken } from '../cqp/cqp.types'
import { isCqpToken } from '../cqp/cqp.types'

describe('Testing correct CQP syntax for words', () => {
    test('one word', () => {
        const singleWordExample = (buildSimpleWordCqp("böcker")[0] as CqpToken).and_block[0][0]
        expect(singleWordExample).toHaveProperty('val', 'böcker')
    })

    test('multiple words', () => {
        // TODO: Remove this 'if' and place this in an expect block using type assertion
        const multipleWordExample = buildSimpleWordCqp("flera böcker")
        if (isCqpToken(multipleWordExample[0]) && isCqpToken(multipleWordExample[1])) {
            expect(multipleWordExample[0].and_block[0][0]).toHaveProperty("val", "flera")
            expect(multipleWordExample[1].and_block[0][0]).toHaveProperty("val", "böcker")
        }
    })

    // TODO: A test which checks for a sentence with multiple separate words, where length of and_blocks matches the amount of words. can be put in 'multiple words'.

    test('prefix', () => {
        const prefixExample = (buildSimpleWordCqp("miss", true)[0] as CqpToken).and_block[0][0]
        expect(prefixExample).toHaveProperty("val", "miss.*")
    })

    test('suffix', () => {
        const suffixExample = (buildSimpleWordCqp("er", false, true)[0] as CqpToken).and_block[0][0]
        expect(suffixExample).toHaveProperty("val", ".*er")
    })

    // TODO: Test for ignore case.

    test('regescape', () => {
        const regescapeExample = (buildSimpleWordCqp("många.")[0] as CqpToken).and_block[0][0]
        expect(regescapeExample.val).toContain('\.')
    })

    test('correct operator', () => {
        const singleWordExample = buildSimpleWordCqp("böcker")
        if (isCqpToken(singleWordExample[0])) {
            expect(singleWordExample[0].and_block[0][0]).toHaveProperty('op', '=')
        }
    })
})

// describe('Lemgram CQP syntax', () => {

// })