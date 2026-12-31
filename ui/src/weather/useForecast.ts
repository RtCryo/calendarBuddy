import { useEffect, useState } from 'react'
import { useAccount } from '../account/context'
import { getAccountZone } from '../calendar/dates'
import { cachedForecast, loadForecast, type Forecast } from './openMeteo'

/** The forecast of the family's place while something shows it. `settled` is false while loading. */
export function useForecast(now: string, shown = true) {
  const place = useAccount().account?.weatherPlace ?? null
  const [loaded, setLoaded] = useState<{ place: object; forecast: Forecast | null } | null>(null)

  // Runs every minute; the module itself asks the service at most every 30 minutes.
  useEffect(() => {
    if (!place || !shown) return
    let live = true
    void loadForecast(place, getAccountZone()).then(forecast => { if (live) setLoaded({ place, forecast }) })
    return () => { live = false }
  }, [place, now, shown])

  const current = place && loaded?.place === place ? loaded : null
  const forecast = current ? current.forecast : place && cachedForecast(place, getAccountZone())
  return { place, forecast, settled: !!current }
}
