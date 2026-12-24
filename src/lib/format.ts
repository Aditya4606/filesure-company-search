const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "1988-03-18" -> "18 Mar 1988". No Date object, so no timezone surprises. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`
}

/** 47400000 -> "₹4.74 Cr", 1500000 -> "₹15 Lakh" */
export function formatCapital(rupees: number): string {
  const trim = (n: number) => String(Number(n.toFixed(2)))
  if (rupees >= 1e7) return `₹${trim(rupees / 1e7)} Cr`
  if (rupees >= 1e5) return `₹${trim(rupees / 1e5)} Lakh`
  return `₹${rupees.toLocaleString('en-IN')}`
}
