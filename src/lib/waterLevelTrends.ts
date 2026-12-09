/** Water-level trend windows and categories from DIE's nm_waterlevel_trends* collections. */
import type { Bin } from "@/lib/facets"

export interface TrendWindow {
  /** Short key, used in dataset ids. */
  id: string
  /** "Past 10 years", "Full record". */
  label: string
  /** "Past 10 yrs", "Full record", for the period toggle. */
  short: string
  collectionId: string
}

/** Longest first, the order the dataset picker lists them. */
export const TREND_WINDOWS: TrendWindow[] = [
  { id: "full", label: "Full record", short: "Full record", collectionId: "nm_waterlevel_trends" },
  { id: "20yr", label: "Past 20 years", short: "Past 20 yrs", collectionId: "nm_waterlevel_trends_20yr" },
  { id: "10yr", label: "Past 10 years", short: "Past 10 yrs", collectionId: "nm_waterlevel_trends_10yr" },
  { id: "5yr", label: "Past 5 years", short: "Past 5 yrs", collectionId: "nm_waterlevel_trends_5yr" },
]

/** The API's `trend_category` values in water-level terms: rising depth to water is a falling level. */
export const TREND_BINS: Bin[] = [
  { label: "Water level falling", value: "increasing", color: "#dc2626" },
  { label: "Water level rising", value: "decreasing", color: "#2563eb" },
  { label: "No significant change", value: "stable", color: "#a8a29e", muted: true },
  { label: "Not enough data", value: "not enough data", color: "#e5e7eb", muted: true, faint: true },
]

export const TREND_TITLE =
  "Water level trend, significant at p < 0.05 (Mann-Kendall test on monthly median depth to water)"

/** A `trend_category` value's bin, if it's one the API defines. */
export function trendBin(category: unknown): Bin | undefined {
  return TREND_BINS.find((b) => b.value === category)
}
