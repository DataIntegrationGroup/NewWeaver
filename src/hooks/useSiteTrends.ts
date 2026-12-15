import { useQuery } from "@tanstack/react-query"

import { fetchSiteRow } from "@/hooks/useSiteRow"
import type { TrendWindow } from "@/lib/waterLevelTrends"

/** One well's trend result for one window; `row` is undefined when the API has none or failed. */
export interface SiteTrend {
  window: TrendWindow
  row?: Record<string, unknown>
  failed?: boolean
}

/** A well's trend in each window, one request per window, so one failure doesn't hide the rest. */
export async function fetchSiteTrends(
  featureId: string,
  windows: TrendWindow[]
): Promise<SiteTrend[]> {
  const results = await Promise.allSettled(
    windows.map((w) => fetchSiteRow(w.collectionId, featureId))
  )
  return results.map((r, i) => ({
    window: windows[i],
    row: r.status === "fulfilled" ? r.value : undefined,
    failed: r.status === "rejected",
  }))
}

export function useSiteTrends(featureId: string, windows: TrendWindow[]) {
  return useQuery({
    queryKey: ["site-trends", featureId, windows.map((w) => w.id)],
    staleTime: 5 * 60 * 1000,
    queryFn: () => fetchSiteTrends(featureId, windows),
    enabled: windows.length > 0,
  })
}
