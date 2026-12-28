// Text gets hard to read across the whole page.
const NARROW = ['rich_text', 'faq', 'quote', 'video', 'buttons']
const PAIRED = ['rich_text', 'faq']

export interface BlockRow<T> {
    layout: 'full' | 'centred' | 'pair';
    blocks: T[];
}

/**
 * Puts two text blocks in a row next to each other, and a single one in the
 * middle, so a page doesn't lean to the left.
 */
export const blockRows = <T extends { type: string }>(blocks: T[]): BlockRow<T>[] => {
    const rows: BlockRow<T>[] = []

    for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i]!
        const next = blocks[i + 1]

        if (next && PAIRED.includes(block.type) && PAIRED.includes(next.type)) {
            rows.push({layout: 'pair', blocks: [block, next]})
            i++
        } else {
            rows.push({layout: NARROW.includes(block.type) ? 'centred' : 'full', blocks: [block]})
        }
    }

    return rows
}
