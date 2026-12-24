import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import EmptyState from './components/EmptyState'
import Filters from './components/Filters'
import ResultRow from './components/ResultRow'
import SearchBar from './components/SearchBar'
import { companies } from './lib/data'
import { MAX_QUERY, MIN_QUERY, createSearch, suggestCins, type Result } from './lib/search'
import { STATUSES, type Status } from './lib/types'

const PAGE_SIZE = 20
const search = createSearch(companies)
const states = [...new Set(companies.map((c) => c.state))].sort()

// Shown when the search box is empty.
const browseAll: Result[] = [...companies]
  .sort(
    (a, b) =>
      a.name.localeCompare(b.name) ||
      Number(b.status === 'Active') - Number(a.status === 'Active') ||
      b.incorporated.localeCompare(a.incorporated),
  )
  .map((company) => ({ company, matchedOn: 'name', tier: 0, score: 0 }))

function readUrl() {
  const p = new URLSearchParams(window.location.search)
  const state = p.get('state') ?? ''
  const status = (p.get('status') ?? '') as Status
  return {
    query: (p.get('q') ?? '').slice(0, MAX_QUERY),
    state: states.includes(state) ? state : '',
    status: STATUSES.includes(status) ? status : ('' as const),
  }
}

export default function App() {
  const [initial] = useState(readUrl)
  const [query, setQuery] = useState(initial.query)
  const [state, setState] = useState(initial.state)
  const [status, setStatus] = useState<Status | ''>(initial.status)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const inputRef = useRef<HTMLInputElement>(null)

  // Typing stays instant; results catch up a moment later if needed.
  const deferred = useDeferredValue(query).trim()
  const tooShort = deferred.length > 0 && deferred.length < MIN_QUERY

  const matches = useMemo(
    () => (deferred.length < MIN_QUERY ? browseAll : search(deferred)),
    [deferred],
  )
  const inState = useMemo(() => matches.filter((r) => !state || r.company.state === state), [matches, state])
  const results = useMemo(() => inState.filter((r) => !status || r.company.status === status), [inState, status])
  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    for (const r of inState) c[r.company.status] = (c[r.company.status] ?? 0) + 1
    return c
  }, [inState])
  const suggestions = useMemo(
    () => (matches.length === 0 ? suggestCins(companies, deferred) : []),
    [matches, deferred],
  )

  useEffect(() => setLimit(PAGE_SIZE), [deferred, state, status])

  useEffect(() => {
    const p = new URLSearchParams()
    if (query) p.set('q', query)
    if (state) p.set('state', state)
    if (status) p.set('status', status)
    const qs = p.toString()
    try {
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
    } catch {
      // Some embedded previews don't allow URL changes.
    }
  }, [query, state, status])

  // "/" jumps to search, Esc clears it.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.isComposing) return
      const target = e.target as HTMLElement
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      } else if (e.key === '/' && target === inputRef.current && !inputRef.current?.value) {
        e.preventDefault() // already in the empty box: don't type the shortcut key
      } else if (e.key === 'Escape' && target.tagName !== 'SELECT') {
        e.preventDefault()
        if (inputRef.current?.value) {
          setQuery('')
          inputRef.current.focus()
        } else inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const clearFilters = () => {
    setState('')
    setStatus('')
  }
  const searching = deferred.length >= MIN_QUERY
  const noun = results.length === 1 ? 'company' : 'companies'

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-white">
        <div className="mx-auto max-w-5xl px-4 pt-8 pb-5 sm:px-6 sm:pt-12">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Company Search</h1>
          <p className="mt-1.5 mb-5 text-muted">Look up a company by its current name, previous name or CIN.</p>
          <SearchBar ref={inputRef} value={query} onChange={setQuery} />
          <Filters
            states={states}
            state={state}
            status={status}
            counts={counts}
            total={inState.length}
            onState={setState}
            onStatus={setStatus}
            onClear={clearFilters}
          />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <p role="status" className="mb-3 text-sm text-muted">
          {tooShort
            ? 'Type at least 2 characters to search.'
            : results.length > 0 && `${results.length} ${noun}${searching ? ' found' : ''}`}
        </p>

        {results.length === 0 ? (
          <EmptyState
            query={deferred}
            state={state}
            status={status}
            hiddenByFilters={matches.length}
            suggestions={suggestions}
            onClearFilters={clearFilters}
            onClearQuery={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            onUseQuery={setQuery}
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {results.slice(0, limit).map((r) => (
              <ResultRow key={r.company.cin} result={r} />
            ))}
          </ul>
        )}

        {results.length > limit && (
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE_SIZE)}
            className="mt-4 w-full cursor-pointer rounded-lg border border-line bg-white py-3 font-medium text-brand hover:bg-brand-soft"
          >
            Show {Math.min(PAGE_SIZE, results.length - limit)} more
          </button>
        )}

        <footer className="mt-10 text-sm text-muted">Demo data: all companies listed here are fictional.</footer>
      </main>
    </div>
  )
}
