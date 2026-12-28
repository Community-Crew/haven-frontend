import type {BoardMember} from '@/types/publicPage.ts'

export interface BoardPerson {
    name: string;
    titles: string[];
    organisation: string | null;
}

/**
 * The API lists every position. Someone with two of them in the same board or
 * commission is shown once, with both.
 */
export const mergeBoardMembers = (members: BoardMember[]): BoardPerson[] => {
    const people = new Map<string, BoardPerson>()

    for (const {name, title, organisation} of members) {
        const tidyName = name.replace(/\s+/g, ' ').trim()
        const key = JSON.stringify([tidyName, organisation])
        const person = people.get(key)

        if (person) person.titles.push(title)
        else people.set(key, {name: tidyName, titles: [title], organisation})
    }

    return [...people.values()]
}
