import {expect, it} from 'vitest'
import {mergeBoardMembers} from './mergeBoardMembers.ts'

it('shows someone with two positions once, but keeps commissions apart', () => {
    expect(mergeBoardMembers([
        {name: 'Ada', title: 'Voorzitter', organisation: null},
        {name: 'Bo  Smit', title: 'Secretaris', organisation: null},
        {name: 'Ada', title: 'Extern', organisation: null},
        {name: 'Ada', title: 'Lid', organisation: 'Feest'},
    ])).toEqual([
        {name: 'Ada', titles: ['Voorzitter', 'Extern'], organisation: null},
        {name: 'Bo Smit', titles: ['Secretaris'], organisation: null},
        {name: 'Ada', titles: ['Lid'], organisation: 'Feest'},
    ])
})
