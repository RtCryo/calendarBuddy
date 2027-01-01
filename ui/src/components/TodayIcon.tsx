/** A calendar page with the number of the day. */
export function TodayIcon({ day }: { day: number }) {
  return <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3.5 7h17" strokeWidth="3" />
    <text x="12" y="17.6" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9" fontWeight="700">{day}</text></svg>
}
