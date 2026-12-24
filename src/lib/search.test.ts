import { describe, expect, it } from 'vitest'
import { companies } from './data'
import { formatCapital } from './format'
import { createSearch, suggestCins } from './search'

const search = createSearch(companies)
const names = (q: string) => search(q).map((r) => r.company.name)

describe('name search', () => {
  it('ignores word order', () => {
    expect(search('logistics manthan').map((r) => r.company.cin).sort()).toEqual(
      search('manthan logistics').map((r) => r.company.cin).sort(),
    )
    expect(names('logistics manthan')[0]).toMatch(/^Manthan Logistics/)
  })

  it.each([
    ['udyan helthcare', /^Udayan Healthcare|^Vasundhra Packaging/],
    ['qulion steel', /^Quillon Steels/],
    ['chem vasu', /^Vasundhra Chemicals/],
    ['blue peak', /^Bluepeak/],
  ])('handles "%s"', (query, expected) => {
    const found = search(query)
    expect(found.length).toBeGreaterThan(0)
    for (const r of found) expect(r.matchedOn === 'oldName' ? r.company.oldName : r.company.name).toMatch(
      query === 'blue peak' ? /Bluepeak/ : /Udayan Healthcare|Quillon Steels|Vasundhra Chemicals/,
    )
    expect(found[0].company.name).toMatch(expected)
  })

  it('finds a company by its previous name and says so', () => {
    const hit = search('Everline Foods Pvt Ltd').find((r) => r.company.cin === 'U91543WB1991PTC100411')
    expect(hit?.matchedOn).toBe('oldName')
    expect(search('Everline Foods Pvt Ltd')[0].matchedOn).toBe('oldName')
  })

  it('ranks current names above the same old name', () => {
    const found = search('Udayan Healthcare')
    expect(found.map((r) => r.matchedOn).indexOf('oldName')).toBeGreaterThan(1)
  })

  it('puts Active first among exact twins', () => {
    const exact = search('manthan logistics').filter((r) => r.tier === 2 && r.company.name === 'Manthan Logistics Private Limited')
    const active = exact.map((r) => r.company.status === 'Active')
    expect(active).toEqual([...active].sort((a, b) => Number(b) - Number(a)))
  })

  it('drops a half-typed suffix', () => {
    expect(names('manthan logistics priv')).toEqual(names('manthan logistics'))
  })
})

describe('CIN search', () => {
  it('matches full, partial, lowercase and spaced input', () => {
    expect(search('u91543wb1991ptc100411')).toHaveLength(1)
    expect(search('U91543 WB 1991')[0].company.cin).toBe('U91543WB1991PTC100411')
    expect(search('100411')[0].company.cin).toBe('U91543WB1991PTC100411')
  })

  it('suggests, but does not auto-match, a mistyped CIN', () => {
    const typo = 'U91543WB1991PTC100141'
    expect(search(typo)).toHaveLength(0)
    expect(suggestCins(companies, typo)[0].cin).toBe('U91543WB1991PTC100411')
  })
})

describe('edge cases', () => {
  it('returns nothing for empty, one-character, symbol and nonsense input', () => {
    for (const q of ['', '   ', 'a', '!!!', 'zzzz qqqq']) expect(search(q)).toEqual([])
  })

  it('survives very long input quickly', () => {
    const start = performance.now()
    search('manthan '.repeat(5000))
    search('x'.repeat(100000))
    expect(performance.now() - start).toBeLessThan(1000)
  })

  it('formats capital', () => {
    expect([47400000, 1500000, 200000, 10000000].map(formatCapital)).toEqual(['₹4.74 Cr', '₹15 Lakh', '₹2 Lakh', '₹1 Cr'])
  })
})
