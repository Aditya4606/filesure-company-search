import type { Status } from '../lib/types'

// Each status differs by colour AND symbol, so it reads without colour too.
const STYLES: Record<Status, { className: string; symbol: string }> = {
  Active: { className: 'bg-emerald-50 text-emerald-900 border-emerald-600', symbol: '●' },
  'Under Liquidation': { className: 'bg-amber-100 text-amber-950 border-amber-600', symbol: '▲' },
  Amalgamated: { className: 'bg-sky-100 text-sky-950 border-sky-600', symbol: '◆' },
  'Strike Off': { className: 'bg-red-100 text-red-900 border-red-600', symbol: '✕' },
}

export default function StatusBadge({ status }: { status: Status }) {
  const style = STYLES[status]
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-semibold ${style.className}`}>
      <span aria-hidden="true" className="text-[0.7rem]">{style.symbol}</span>
      {status}
    </span>
  )
}
