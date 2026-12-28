import {describe, expect, it} from 'vitest'
import {blockRows} from '@/utils/blockRows'

const rows = (...types: string[]) => blockRows(types.map(type => ({type}))).map(row => [row.layout, ...row.blocks.map(block => block.type)])

describe('blockRows', () => {
    it('pairs text blocks that follow each other', () => {
        expect(rows('hero', 'rich_text', 'rich_text', 'rooms', 'faq', 'rich_text')).toEqual([
            ['full', 'hero'], ['pair', 'rich_text', 'rich_text'], ['full', 'rooms'], ['pair', 'faq', 'rich_text'],
        ])
    })

    it('centres what is left on its own', () => {
        expect(rows('rich_text', 'rich_text', 'rich_text', 'quote')).toEqual([
            ['pair', 'rich_text', 'rich_text'], ['centred', 'rich_text'], ['centred', 'quote'],
        ])
        expect(rows()).toEqual([])
    })
})
