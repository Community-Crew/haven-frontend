// For tiles next to each other: take them in turn.
const BRAND_TILES = [
    'bg-haven-yellow text-haven-blue',
    'bg-haven-pink text-haven-blue',
    'bg-haven-light-blue text-haven-blue',
    'bg-haven-green text-white',
    'bg-haven-red text-haven-blue',
]

export const brandTile = (index: number) => BRAND_TILES[index % BRAND_TILES.length]
