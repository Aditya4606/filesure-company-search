import { STATUSES, type Status } from '../lib/types'

interface Props {
  states: string[]
  state: string
  status: Status | ''
  counts: Record<string, number>
  total: number
  onState: (state: string) => void
  onStatus: (status: Status | '') => void
  onClear: () => void
}

export default function Filters({ states, state, status, counts, total, onState, onStatus, onClear }: Props) {
  const chips = [
    { value: '' as const, label: 'All', count: total },
    ...STATUSES.map((s) => ({ value: s, label: s, count: counts[s] ?? 0 })),
  ]
  return (
    <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
      <select
        aria-label="State"
        value={state}
        onChange={(e) => onState(e.target.value)}
        className={`h-10 w-full cursor-pointer rounded-lg border bg-white px-3 text-sm sm:w-52 ${state ? 'border-brand font-medium' : 'border-line'}`}
      >
        <option value="">All states</option>
        {states.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>

      <div role="group" aria-label="Status" className="flex flex-wrap gap-1.5 sm:gap-2">
        {chips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            aria-pressed={status === chip.value}
            onClick={() => onStatus(chip.value)}
            className={`h-9 cursor-pointer rounded-full border px-3 text-sm sm:h-10 sm:px-3.5 ${
              status === chip.value
                ? 'border-brand bg-brand font-medium text-white'
                : 'border-line bg-white hover:border-brand'
            }`}
          >
            {chip.label}
            <span className={`ml-1.5 tabular-nums ${status === chip.value ? 'text-white/85' : 'text-muted'}`}>{chip.count}</span>
          </button>
        ))}
      </div>

      {(state || status) && (
        <button type="button" onClick={onClear} className="cursor-pointer self-start text-sm font-medium text-brand underline-offset-4 hover:underline lg:self-auto">
          Clear filters
        </button>
      )}
    </div>
  )
}
