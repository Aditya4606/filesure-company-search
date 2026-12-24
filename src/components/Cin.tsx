import { useEffect, useRef, useState } from 'react'

/** Start and end of each CIN part: listing, industry code, state, year, company type, serial. */
const PARTS = [[0, 1], [1, 6], [6, 8], [8, 12], [12, 15], [15, 21]]

/** Older method, for places where the Clipboard API is missing or blocked. */
function copyWithSelection(text: string): boolean {
  const previous = document.activeElement as HTMLElement | null
  const area = document.createElement('textarea')
  area.value = text
  area.readOnly = true // stops the phone keyboard from opening
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  previous?.focus()
  return ok
}

export default function Cin({ value }: { value: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    let ok = true
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      ok = copyWithSelection(value)
    }
    setState(ok ? 'copied' : 'failed')
    window.clearTimeout(timer.current) // a second click restarts the countdown
    timer.current = window.setTimeout(() => setState('idle'), 2000)
  }

  return (
    <div className="flex flex-wrap items-center gap-x-1">
      {/* Gaps are visual only, so selecting the text still gives an unbroken CIN. */}
      <span className="font-medium whitespace-nowrap tabular-nums slashed-zero">
        {value.length === 21
          ? PARTS.map(([from, to]) => (
              <span key={from} className="mr-1 last:mr-0">{value.slice(from, to)}</span>
            ))
          : value}
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy CIN ${value}`}
        className={`min-w-18 cursor-pointer rounded px-1.5 py-0.5 text-sm font-medium ${
          state === 'copied' ? 'bg-emerald-100 text-emerald-900' : state === 'failed' ? 'bg-red-100 text-red-900' : 'text-brand hover:bg-brand-soft'
        }`}
      >
        {state === 'copied' ? 'Copied!' : state === 'failed' ? 'Not copied' : 'Copy'}
      </button>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'CIN copied' : state === 'failed' ? 'Copy failed. Select the number and copy it.' : ''}
      </span>
    </div>
  )
}
