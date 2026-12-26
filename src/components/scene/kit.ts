/** The reference outfit: charcoal with white trim, white socks and sneakers. */
export const TEAM_KIT = {
  jerseyColor: '#41444e',
  shortsColor: '#393c45',
  sockColor: '#f4f4f2',
  shoeColor: '#f4f4f2',
}

/** Everyone shares one face and body: only the hair and the skin tone change. */
export type Look = {
  skin: string
  hair: 'quiff' | 'buzz' | 'bald' | 'afro' | 'locks' | 'curly' | 'long'
  hairColor: string
}

/** The reference character himself. */
export const DEFAULT_LOOK: Look = { skin: '#eeb592', hair: 'quiff', hairColor: '#6e4423' }

/** By shirt number. */
export const LOOKS: Record<number, Look> = {
  2: { skin: '#f3c6a5', hair: 'long', hairColor: '#c98a3c' },
  4: { skin: '#5c3a27', hair: 'buzz', hairColor: '#140d0a' },
  5: { skin: '#c68863', hair: 'curly', hairColor: '#2b1a10' },
  8: DEFAULT_LOOK,
  9: { skin: '#7a4a30', hair: 'locks', hairColor: '#1b120c' },
  10: { skin: '#8d5a3b', hair: 'afro', hairColor: '#17100c' },
}

export const REFEREE_LOOK: Look = { skin: '#d9a079', hair: 'bald', hairColor: '#4a3020' }
export const COACH_LOOK: Look = { skin: '#c68863', hair: 'quiff', hairColor: '#b9b9b9' }
