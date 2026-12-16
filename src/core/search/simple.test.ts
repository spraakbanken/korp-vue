import { expect, describe, test } from 'vitest'
import { buildSimpleWordCqp } from './simple'
import type { CqpToken } from '../cqp/cqp.types'
import { isCqpToken } from '../cqp/cqp.types'

describe('Testing correct CQP syntax for words', () => {
    test('one word', () => {
        const single_word_example = (buildSimpleWordCqp("böcker")[0] as CqpToken).and_block[0][0]
        expect(single_word_example).toHaveProperty('val', 'böcker')
    })

    test('multiple words', () => {
        // TODO: Remove this 'if' and place this in an expect block using type assertion
        const multiple_word_example = buildSimpleWordCqp("flera böcker")
        if (isCqpToken(multiple_word_example[0]) && isCqpToken(multiple_word_example[1])) {
            expect(multiple_word_example[0].and_block[0][0]).toHaveProperty("val", "flera")
            expect(multiple_word_example[1].and_block[0][0]).toHaveProperty("val", "böcker")
        }
    })

    // TODO: A test which checks for a sentence with multiple separate words, where length of and_blocks matches the amount of words. can be put in 'multiple words'.

    test('prefix', () => {
        const prefix_example = (buildSimpleWordCqp("miss", true)[0] as CqpToken).and_block[0][0]
        expect(prefix_example).toHaveProperty("val", "miss.*")
    })

    test('suffix', () => {
        const suffix_example = (buildSimpleWordCqp("er", false, true)[0] as CqpToken).and_block[0][0]
        expect(suffix_example).toHaveProperty("val", "miss.*")
    })

    // TODO: Test for ignore case.

    test('regescape', () => {
        const punctuation_example = (buildSimpleWordCqp("många.")[0] as CqpToken).and_block[0][0]
            expect(punctuation_example).toContain('\.')
    })

    test('correct operator', () => {
        const single_word_example = buildSimpleWordCqp("böcker")
        if (isCqpToken(single_word_example[0])) {
            expect(single_word_example[0].and_block[0][0]).toHaveProperty('op', '=')
        }
    })
})

// describe('Lemgram CQP syntax', () => {

// })