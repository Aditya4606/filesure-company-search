import type { Ref } from 'react'
import { MAX_QUERY } from '../lib/search'

interface Props {
  value: string
  onChange: (value: string) => void
  ref: Ref<HTMLInputElement>
}

export default function SearchBar({ value, onChange, ref }: Props) {
  return (
    <div>
      <div className="relative">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted">
          <circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.75" />
          <path d="m13 13 4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
        <input
          ref={ref}
          type="search"
          value={value}
          maxLength={MAX_QUERY}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search by company name, previous name or CIN"
          placeholder="Company name or CIN"
          autoComplete="off"
          spellCheck={false}
          autoFocus={window.matchMedia('(pointer: fine)').matches}
          className="h-14 w-full rounded-xl border border-[#c9c7de] bg-white pr-20 pl-12 text-base text-ellipsis shadow-sm placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/15 focus:outline-none sm:text-lg"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-md px-3 py-2 text-sm font-medium text-brand hover:bg-brand-soft"
          >
            Clear
          </button>
        ) : (
          // Desktop only: phones have no "/" shortcut to explain.
          <span className="group absolute top-1/2 right-4 hidden -translate-y-1/2 sm:block">
            <kbd
              aria-describedby="slash-tip"
              onClick={(e) => e.currentTarget.closest('div')?.querySelector('input')?.focus()}
              className="block cursor-pointer rounded border border-line bg-paper px-2 py-0.5 font-sans text-sm text-muted group-hover:border-brand group-hover:text-brand"
            >
              /
            </kbd>
            <span
              id="slash-tip"
              role="tooltip"
              className="pointer-events-none invisible absolute top-1/2 right-full z-10 mr-2 -translate-y-1/2 rounded-md bg-ink px-2.5 py-1.5 text-sm whitespace-nowrap text-white group-hover:visible"
            >
              Press / to search
            </span>
          </span>
        )}
      </div>
      {value.length >= MAX_QUERY && (
        <p className="mt-2 text-sm text-muted">Only the first {MAX_QUERY} characters are searched.</p>
      )}
    </div>
  )
}
