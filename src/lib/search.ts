import Fuse from 'fuse.js'
import { basic, compactId, coreName, coreQuery, looksLikeId } from './normalize'
import type { Company } from './types'

// ---- Tunables ---------------------------------------------------------------
export const MAX_QUERY = 100
export const MIN_QUERY = 2
const THRESHOLD = 0.35 // 0 = exact only, 1 = match anything
const OLD_NAME_PENALTY = 1.3 // a fuzzy old-name hit ranks a bit below a current-name hit
const MAX_TYPOS_IN_CIN = 2

/** Lower tier ranks first. */
const TIER = { exactId: 0, partialId: 1, exactName: 2, exactOldName: 3, fuzzy: 4 } as const

export interface Result {
  company: Company
  matchedOn: 'name' | 'oldName' | 'cin'
  tier: number
  score: number
}

export function createSearch(companies: Company[]) {
  const records = companies.map((company) => ({
    company,
    name: coreName(company.name),
    oldName: coreName(company.oldName),
    full: basic(company.name),
    oldFull: basic(company.oldName),
  }))

  // One index per field, so we always know which name a result matched on.
  const index = (key: 'name' | 'oldName') =>
    new Fuse(records, {
      keys: [key],
      includeScore: true,
      ignoreLocation: true,
      ignoreFieldNorm: true,
      useTokenSearch: true,
      tokenMatch: 'all', // every typed word must match, in any order
      threshold: THRESHOLD,
    })
  const byName = index('name')
  const byOldName = index('oldName')

  function searchId(query: string): Result[] {
    const id = compactId(query)
    return companies
      .filter((c) => c.cin.includes(id))
      .map((company) => ({
        company,
        matchedOn: 'cin' as const,
        tier: company.cin === id ? TIER.exactId : TIER.partialId,
        score: company.cin.indexOf(id), // prefix matches first
      }))
  }

  function searchName(query: string): Result[] {
    const core = coreQuery(query)
    const found = new Map<Company, Result>()
    const keep = (r: Result) => {
      const current = found.get(r.company)
      if (!current || r.tier < current.tier || (r.tier === current.tier && r.score < current.score)) {
        found.set(r.company, r)
      }
    }

    // Query is only words like "India" or "Private Limited": plain text match on the full name.
    if (!core) {
      const text = basic(query)
      if (!text) return []
      for (const r of records) {
        if (r.full.includes(text)) keep({ company: r.company, matchedOn: 'name', tier: TIER.fuzzy, score: 0 })
        else if (r.oldFull.includes(text)) keep({ company: r.company, matchedOn: 'oldName', tier: TIER.fuzzy, score: 1 })
      }
      return [...found.values()]
    }

    for (const { item, score = 0 } of byName.search(core)) {
      const tier = item.name === core ? TIER.exactName : TIER.fuzzy
      keep({ company: item.company, matchedOn: 'name', tier, score })
    }
    for (const { item, score = 0 } of byOldName.search(core)) {
      const exact = item.oldName === core
      keep({
        company: item.company,
        matchedOn: 'oldName',
        tier: exact ? TIER.exactOldName : TIER.fuzzy,
        score: exact ? score : score * OLD_NAME_PENALTY + 0.01,
      })
    }
    return [...found.values()]
  }

  /** How many of the typed words (India, Limited, ...) appear as written. Breaks ties between twins. */
  function wordsInCommon(result: Result, words: string[]) {
    const c = result.company
    const target = basic(result.matchedOn === 'oldName' ? c.oldName : c.name).split(' ')
    return words.filter((w) => target.includes(w)).length
  }

  return function search(rawQuery: string): Result[] {
    const query = rawQuery.slice(0, MAX_QUERY).trim()
    if (query.length < MIN_QUERY) return []

    const results = looksLikeId(query) ? searchId(query) : searchName(query)
    const words = basic(query).split(' ')
    const bucket = (score: number) => Math.round(score * 100) // near-equal scores count as a tie

    return results.sort(
      (a, b) =>
        a.tier - b.tier ||
        bucket(a.score) - bucket(b.score) ||
        wordsInCommon(b, words) - wordsInCommon(a, words) ||
        Number(b.company.status === 'Active') - Number(a.company.status === 'Active') ||
        b.company.incorporated.localeCompare(a.company.incorporated),
    )
  }
}

/** For a CIN typed with a typo or two: the closest real ones. Never mixed into normal results. */
export function suggestCins(companies: Company[], query: string): Company[] {
  const id = compactId(query)
  if (!looksLikeId(query) || id.length < 19 || id.length > 23) return []
  return companies
    .map((company) => ({ company, distance: editDistance(id, company.cin) }))
    .filter((x) => x.distance <= MAX_TYPOS_IN_CIN)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map((x) => x.company)
}

/** Edit distance where swapping two neighbouring characters counts as one typo. */
function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      }
    }
  }
  return d[a.length][b.length]
}
