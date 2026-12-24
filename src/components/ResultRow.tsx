import { formatCapital, formatDate } from '../lib/format'
import type { Result } from '../lib/search'
import Cin from './Cin'
import StatusBadge from './StatusBadge'

export default function ResultRow({ result }: { result: Result }) {
  const { company: c, matchedOn } = result
  return (
    <li className="p-4 sm:px-6 sm:py-5">
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:justify-between sm:gap-4">
        <h2 className="min-w-0 text-lg leading-snug font-semibold break-words">{c.name}</h2>
        <StatusBadge status={c.status} />
      </div>

      {matchedOn === 'oldName' ? (
        <p className="mt-2 rounded-r-md border-l-4 border-brand bg-brand-soft px-3 py-2 text-sm">
          <span className="font-semibold text-brand-dark">Matched previous name: </span>
          <span className="font-medium">{c.oldName}</span>
        </p>
      ) : (
        c.oldName && <p className="mt-1 text-sm text-muted">Previously {c.oldName}</p>
      )}

      {/* Fixed column widths so these line up from row to row. */}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-[1fr_1fr_1fr_19rem]">
        <Field label="State">{c.state}</Field>
        <Field label="Incorporated">{formatDate(c.incorporated)}</Field>
        <Field label="Paid-up capital">{formatCapital(c.paidUpCapital)}</Field>
        <div className="col-span-2 min-w-0 md:col-span-1">
          <dt className="text-sm text-muted">CIN</dt>
          <dd><Cin value={c.cin} /></dd>
        </div>
      </dl>
    </li>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium tabular-nums">{children}</dd>
    </div>
  )
}
