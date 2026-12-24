/** Order here is the order of the status filter chips. */
export const STATUSES = ['Active', 'Under Liquidation', 'Amalgamated', 'Strike Off'] as const
export type Status = (typeof STATUSES)[number]

export interface Company {
  cin: string
  name: string
  oldName: string
  state: string
  incorporated: string // yyyy-mm-dd
  status: Status
  paidUpCapital: number // rupees
}
