export const TEAM_KIT = {
  jerseyColor: '#2349ff',
  shortsColor: '#1832b8',
  sockColor: '#ffffff',
  shoeColor: '#f4f4f2',
}

/** What makes each person recognisable; the kit stays the same for the whole team. */
export type Look = {
  skin: string
  hair: 'quiff' | 'short' | 'buzz' | 'bald' | 'afro' | 'locks' | 'bun' | 'mohawk' | 'curly' | 'long'
  hairColor: string
  height: number
  build: number
  beard?: boolean
  glasses?: boolean
  headband?: string
  longSleeves?: boolean
  shoeColor?: string
  eyeColor?: string
}

export const DEFAULT_LOOK: Look = { skin: '#8d5a3b', hair: 'quiff', hairColor: '#17100c', height: 1, build: 1 }

/** By shirt number. */
export const LOOKS: Record<number, Look> = {
  2: { skin: '#e8b48c', hair: 'long', hairColor: '#c98a3c', height: 0.96, build: 0.92, headband: '#faf6ea', eyeColor: '#3f7a4a' },
  4: { skin: '#5c3a27', hair: 'bald', hairColor: '#17100c', height: 1.1, build: 1.16, beard: true },
  5: { skin: '#c68863', hair: 'curly', hairColor: '#2b1a10', height: 1.02, build: 1, glasses: true, shoeColor: '#f2b83b' },
  8: { skin: '#f0c8a0', hair: 'quiff', hairColor: '#7a4a25', height: 0.92, build: 1.04, eyeColor: '#2f6fd0' },
  9: { skin: '#6f432a', hair: 'locks', hairColor: '#1b120c', height: 1.06, build: 0.98, headband: '#c4270c', shoeColor: '#0d1440' },
  10: { skin: '#8d5a3b', hair: 'afro', hairColor: '#17100c', height: 0.98, build: 1.02 },
}

export const REFEREE_LOOK: Look = { skin: '#e0ac82', hair: 'quiff', hairColor: '#c9a15a', height: 1.04, build: 0.94, eyeColor: '#3a78b8' }
export const COACH_LOOK: Look = { skin: '#c68863', hair: 'short', hairColor: '#b9b9b9', height: 1.03, build: 1.2, beard: true }
