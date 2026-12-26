import type { CSSProperties } from 'react'

/** Letters that leap one after the other when the pointer passes over the title. */
export function Letters({ text, offset = 0 }: { text: string; offset?: number }) {
  const words = text.split(' ')
  return words.map((word, w) => {
    const start = offset + words.slice(0, w).join('').length
    return (
      <span key={w} aria-hidden="true">
        {w > 0 && ' '}
        <span className="jump-word">
          {[...word].map((letter, i) => (
            <span className="jump" key={i} style={{ '--j': start + i } as CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      </span>
    )
  })
}

export function Title({ children }: { children: string }) {
  return (
    <h2 className="jumpy" aria-label={children}>
      <Letters text={children} />
    </h2>
  )
}
