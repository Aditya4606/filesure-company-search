import Papa from 'papaparse'
import csv from '../data/companies.csv?raw'
import type { Company, Status } from './types'

export function parseCompanies(text: string): Company[] {
  const { data } = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true })
  return data.map((row) => ({
    cin: row.company_number.trim(),
    name: row.name.trim(),
    oldName: (row.old_name ?? '').trim(),
    state: row.state.trim(),
    incorporated: row.incorporated.trim(),
    status: row.status.trim() as Status,
    paidUpCapital: Number(row.paid_up_capital_inr),
  }))
}

export const companies = parseCompanies(csv)
