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
    id: "bureau-data-ocotillo",
    date: "2026-12-18",
    tag: "data",
    title: "New NMBGMR groundwater data is arriving in Weaver",
    body: `Groundwater level and water chemistry data from the NM Bureau of Geology and Mineral Resources now come straight from Ocotillo, the Bureau's new system for managing its data. Our pipeline pulls from Ocotillo on a regular schedule, so new Bureau measurements show up in Weaver after the Bureau records them. Records from 2025 and 2026 are already on the [map](/map) and in the [Weaver API](/help#api).

The Bureau went through a data migration effort to improve data quality and delivery. As always, if you notice any data issues in Weaver, please let us know.

This is the first of the updates promised in our [December 8 post](/updates#source-data-2026). We'll keep posting here as sources are updated.`,
  },
  {
    id: "source-data-2026",
    date: "2026-12-08",
    tag: "data",
    title: "2026 data from some sources is on its way",
    body: `Most 2026 groundwater level and water chemistry measurements from the Bureau and several partner agencies aren't in Weaver yet. Now that Weaver 2.0 has launched, getting them in is our main focus this winter. We expect the updated data to arrive in early 2027.

We've been rebuilding the pipelines that bring each source's data into Weaver, alongside the Bureau of Geology. Once they're finished, new records will arrive as each source publishes them, instead of in large batches like this one. Until then, recent records from these sources will take longer to appear:

- NM Bureau of Geology and Mineral Resources
- City of Albuquerque
- Bernalillo County
- Pecos Valley Artesian Conservancy District
- Elephant Butte Irrigation District
- NM Office of the State Engineer, Roswell
- Estancia Basin Water Planning Committee

Data from USGS, the Water Quality Portal, the NMED Drinking Water Bureau, the Bureau of Reclamation and the ISC Seven Rivers program is unaffected.

Everything already in Weaver is still available on the [map](/map), on the [Datasets](/datasets) page and through the [Weaver API](/help#api). We'll post here as each source is brought up to date. Questions? Email [data-services-nmbg@nmt.edu](mailto:data-services-nmbg@nmt.edu).`,
  },
  {
    id: "weaver-2-is-live",
    date: "2026-11-17",
    tag: "announcement",
    title: "Weaver 2.0 is live",
    body: `Welcome to the new version of Weaver. It brings together groundwater level and water quality data from the Bureau and partner agencies as integrated datasets. With it you can:

- Browse every integrated dataset on the [Datasets](/datasets) page
- View sites and hydrographs on the [map](/map)
- Download the data behind any filtered view
- Connect the [Weaver API](/help#api) directly to ArcGIS Pro, QGIS or your own scripts

Weaver's data now comes from our open-source data integration pipelines, which combine each agency's data into shared datasets. The map and the Weaver API read from the same datasets, so what you see in Weaver matches what you download or connect to. Links from the old Weaver should open the matching page here.`,
    banner: { until: "2027-01-31" },
  },
]
