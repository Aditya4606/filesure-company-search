/** Words that say what kind of company it is, not which company it is. */
const NOISE = new Set(['private', 'pvt', 'limited', 'ltd', 'llp', 'india'])

/** Lowercase, strip accents and punctuation, collapse spaces. */
export function basic(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** The distinctive part of a name: "Quillon Agro (India) Pvt. Ltd." -> "quillon agro" */
export function coreName(text: string): string {
  return basic(text)
    .split(' ')
    .filter((word) => !NOISE.has(word))
    .join(' ')
}

/** Like coreName, but also drops a half-typed suffix at the end ("manthan logistics priv"). */
export function coreQuery(text: string): string {
  const words = coreName(text).split(' ')
  const last = words[words.length - 1]
  if (words.length > 1 && last.length >= 3 && ['private', 'limited'].some((w) => w.startsWith(last))) {
    words.pop()
  }
  return words.join(' ')
}

export function compactId(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/** One word of letters and digits, e.g. a full or partial CIN / LLPIN. Spaces and hyphens allowed. */
export function looksLikeId(text: string): boolean {
  const id = compactId(text)
  return id.length >= 4 && /\d/.test(id) && /^[A-Za-z0-9\s\-/.]+$/.test(text)
}
