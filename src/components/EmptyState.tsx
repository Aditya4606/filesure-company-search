import type { Company, Status } from '../lib/types'

interface Props {
  query: string
  state: string
  status: Status | ''
  hiddenByFilters: number
  suggestions: Company[]
  onClearFilters: () => void
  onClearQuery: () => void
  onUseQuery: (query: string) => void
}

const button = 'cursor-pointer rounded-lg px-4 py-2.5 text-sm font-medium'

export default function EmptyState(props: Props) {
  const { query, state, status, hiddenByFilters, suggestions } = props
  const filters = [state, status].filter(Boolean).join(' and ')
  const hidden = hiddenByFilters > 0

  return (
    <div className="rounded-xl border border-line bg-white p-5 sm:p-8">
      <h2 className="text-lg font-semibold break-words">
        {hidden
          ? `No matches with ${filters} selected`
          : <>No companies match “{query.length > 60 ? `${query.slice(0, 60)}…` : query}”</>}
      </h2>

      {hidden ? (
        <p className="mt-2 text-muted">
          {hiddenByFilters} {hiddenByFilters === 1 ? 'company matches' : 'companies match'} your search without the filters.
        </p>
      ) : (
        <>
          {suggestions.length > 0 && (
            <div className="mt-3">
              <p className="font-medium">Did you mean one of these CINs? Check it carefully before relying on it.</p>
              <ul className="mt-2 space-y-2">
                {suggestions.map((c) => (
                  <li key={c.cin}>
                    <button type="button" onClick={() => props.onUseQuery(c.cin)} className="cursor-pointer text-left break-all text-brand underline underline-offset-4">
                      {c.cin} ({c.name})
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-3 text-muted">What to try next:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
            <li>Check the spelling.</li>
            <li>Use fewer words, such as just the first part of the name.</li>
            <li>Try a previous name of the company.</li>
            <li>Search by CIN. Part of the number is enough.</li>
          </ul>
        </>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {(state || status) && (
          <button type="button" onClick={props.onClearFilters} className={`${button} bg-brand text-white hover:bg-brand-dark`}>
            Clear filters
          </button>
        )}
        {query && (
          <button type="button" onClick={props.onClearQuery} className={`${button} border border-line hover:border-brand`}>
            Clear search
          </button>
        )}
      </div>
    </div>
  )
}
