export const TEAM_KIT = {
  jerseyColor: '#2349ff',
  shortsColor: '#ffffff',
  sockColor: '#2349ff',
  shoeColor: '#c4270c',
}

/** What makes each person recognisable; the kit stays the same for the whole team. */
export type Look = {
  skin: string
  hair: 'short' | 'buzz' | 'bald' | 'afro' | 'locks' | 'bun' | 'mohawk' | 'curly' | 'long'
  hairColor: string
  height: number
  build: number
  beard?: boolean
  glasses?: boolean
  headband?: string
  longSleeves?: boolean
  shoeColor?: string
}

export const DEFAULT_LOOK: Look = { skin: '#8d5a3b', hair: 'short', hairColor: '#17100c', height: 1, build: 1 }

/** By shirt number. */
export const LOOKS: Record<number, Look> = {
  2: { skin: '#e8b48c', hair: 'long', hairColor: '#c98a3c', height: 0.96, build: 0.92, headband: '#faf6ea' },
  4: { skin: '#5c3a27', hair: 'bald', hairColor: '#17100c', height: 1.1, build: 1.16, beard: true },
  5: { skin: '#c68863', hair: 'curly', hairColor: '#2b1a10', height: 1.02, build: 1, glasses: true, shoeColor: '#f2b83b' },
  8: { skin: '#f0c8a0', hair: 'mohawk', hairColor: '#b33a1e', height: 0.9, build: 0.95, longSleeves: true, shoeColor: '#faf6ea' },
  9: { skin: '#6f432a', hair: 'locks', hairColor: '#1b120c', height: 1.06, build: 0.98, headband: '#c4270c', shoeColor: '#0d1440' },
  10: { skin: '#8d5a3b', hair: 'afro', hairColor: '#17100c', height: 0.98, build: 1.02 },
}

export const REFEREE_LOOK: Look = { skin: '#e0ac82', hair: 'buzz', hairColor: '#6b4a2b', height: 1.04, build: 0.94 }
export const COACH_LOOK: Look = { skin: '#c68863', hair: 'short', hairColor: '#b9b9b9', height: 1.03, build: 1.2, beard: true }
