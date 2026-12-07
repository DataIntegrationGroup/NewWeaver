/**
 * What's new entries: announcements and changelog notes shown on /updates,
 * in the header's megaphone popover and, when flagged, in the site banner.
 *
 * Written by people, not generated from CHANGELOG.md. To publish an update,
 * add an entry and merge; the page sorts by date, newest first. See
 * README "Publishing an update".
 */

/** Labels an entry can carry. `tone` picks a theme color token for its dot. */
export const TAGS = {
  announcement: { label: "Announcement", tone: "primary" },
  feature: { label: "New feature", tone: "success" },
  improvement: { label: "Improvement", tone: "info" },
  data: { label: "Data", tone: "chart-2" },
  fix: { label: "Fix", tone: "muted" },
  maintenance: { label: "Maintenance", tone: "warning" },
} as const

export type TagId = keyof typeof TAGS
export type TagTone = (typeof TAGS)[TagId]["tone"]

export interface Announcement {
  /** Stable, unique id: the entry's anchor (/updates#id) and banner-dismissal key. */
  id: string
  /** YYYY-MM-DD. */
  date: string
  tag: TagId
  title: string
  /**
   * Plain text. A blank line starts a new paragraph, a block of lines starting
   * with "- " is a bulleted list, and [text](url) is a link (in-app paths
   * such as /map stay in the app).
   */
  body: string
  /** Also show in the site-wide banner through `until` (YYYY-MM-DD, inclusive). */
  banner?: { until: string }
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "weaver-2-is-live",
    date: "2026-11-17",
    tag: "announcement",
    title: "Weaver 2.0 is live",
    body: `Weaver has a new version at the same address, weaver.newmexicowaterdata.org. It brings together groundwater level and water quality data from the Bureau and partner agencies as integrated datasets. With it you can:

- Browse every integrated dataset on the [Datasets](/datasets) page
- View sites and hydrographs on the [map](/map)
- Download the data behind any filtered view
- Connect the [Weaver API](/help#api) directly to ArcGIS Pro, QGIS or your own scripts

Weaver's data now comes from our open-source data integration pipelines, which combine each agency's data into shared datasets. The map and the Weaver API read from the same datasets, so what you see in Weaver matches what you download or connect to. Links from the old Weaver should open the matching page here.`,
    banner: { until: "2027-01-31" },
  },
]
