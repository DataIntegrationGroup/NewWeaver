/**
 * Announcements and changelog entries shown on the What's new page (/updates).
 *
 * This file is the content source: it is written by people, not generated
 * from CHANGELOG.md. To publish an update, add an entry to the top of the
 * list and merge. Newest entries first is a convention, not a requirement;
 * the page sorts by date.
 *
 * MOCKUP (W10-506): the entries below are sample copy for review.
 */

export const TAGS = {
  announcement: { label: "Announcement", tone: "primary" },
  feature: { label: "New feature", tone: "success" },
  improvement: { label: "Improvement", tone: "info" },
  data: { label: "Data", tone: "data" },
  fix: { label: "Fix", tone: "muted" },
  maintenance: { label: "Maintenance", tone: "warning" },
} as const

export type TagId = keyof typeof TAGS

export interface Announcement {
  /** Stable id, used for links (/updates#id) and to remember a dismissed banner. */
  id: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  tag: TagId
  title: string
  /**
   * Body text. Blank lines separate paragraphs, lines starting with "- " make
   * a list, and [text](url) makes a link (in-app paths like /map work too).
   */
  body: string
  /** Also show this entry in the site-wide banner until the date passes. */
  banner?: { until: string }
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "2026-12-maintenance-window",
    date: "2026-12-07",
    tag: "maintenance",
    title: "Scheduled maintenance on December 15",
    body: `The Weaver API will be offline for about two hours on Monday, December 15, from 7 to 9 AM Mountain time, while we move it to new servers.

The map and datasets pages will still load, but water level and water quality data won't be available during the window. Downloads started before the window will finish.`,
    banner: { until: "2026-12-15" },
  },
  {
    id: "2026-12-whats-new-page",
    date: "2026-12-03",
    tag: "announcement",
    title: "Introducing What's new",
    body: `This page is where we'll post new features, data updates, fixes and planned maintenance for Weaver. Filter by label to find the kind of update you care about.

Have feedback on Weaver? We'd like to hear it. See [Help](/help) for how to reach us.`,
  },
  {
    id: "2026-11-weaver-2",
    date: "2026-11-20",
    tag: "feature",
    title: "Weaver 2.0 is live",
    body: `The new Weaver replaces the legacy site at weaver.newmexicowaterdata.org. Highlights:

- One [map](/map) for water levels and water quality from every agency
- A [Datasets](/datasets) page to browse and search every integrated product
- Shareable links: the map's layers, extent and selection are saved in the URL
- Downloads of any filtered result

Old Weaver links, including site pages, redirect to the closest page here.`,
  },
  {
    id: "2026-11-ose-pod-refresh",
    date: "2026-11-12",
    tag: "data",
    title: "OSE points of diversion refreshed",
    body: `The Office of the State Engineer points of diversion layer now reflects OSE's November release. Use the filters on the [map](/map) to narrow by use or status.`,
  },
  {
    id: "2026-11-catalog-renamed",
    date: "2026-11-04",
    tag: "improvement",
    title: "Catalog is now Datasets",
    body: `We renamed the Catalog page to Datasets to better describe what's there. Old /catalog links, including saved searches, still work.`,
  },
  {
    id: "2026-10-hydrograph-gaps",
    date: "2026-10-28",
    tag: "fix",
    title: "Hydrographs no longer join across data gaps",
    body: `Water level charts used to draw a straight line across long periods with no measurements. Gaps now show as breaks in the line.`,
  },
  {
    id: "2026-10-water-quality-sources",
    date: "2026-10-15",
    tag: "data",
    title: "More water quality sources",
    body: `Water quality results from additional agencies are now part of the integrated water quality dataset. See [Datasets](/datasets) for the full source list.`,
  },
]
