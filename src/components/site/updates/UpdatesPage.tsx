import { Link, useNavigate, useSearch } from "@tanstack/react-router"
import { RssIcon } from "lucide-react"
import { cn } from "cn"

import { DatasetFilters } from "@/components/site/datasets/DatasetFilters"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { PageDescription, PageHeader, PageTitle } from "@/components/ui/page"
import { useDocumentTitle } from "@/hooks/useDocumentTitle"
import { TAGS, type TagId } from "@/content/announcements"
import { SitePage } from "../SitePage"
import {
  AnnouncementBody,
  TagBadge,
  formatDate,
  sortedAnnouncements,
  tagDotClass,
} from "./announcementUtils"

/** `tags` is a comma-joined list of label ids, like the Datasets page's `sources`. */
export interface UpdatesSearch {
  tags?: string
}

function parseTags(raw: unknown): TagId[] {
  if (typeof raw !== "string") return []
  return raw.split(",").filter((t): t is TagId => Object.hasOwn(TAGS, t))
}

export function validateUpdatesSearch(raw: Record<string, unknown>): UpdatesSearch {
  const tags = parseTags(raw.tags)
  return { tags: tags.length ? tags.join(",") : undefined }
}

const TAG_IDS = Object.keys(TAGS) as TagId[]

/**
 * What's new: human-written announcements and changelog entries from
 * src/content/announcements.ts, filterable by label. The filter lives in the
 * URL (?tags=data,fix) so a filtered view can be shared.
 *
 * MOCKUP (W10-506).
 */
export function UpdatesPage() {
  useDocumentTitle("Weaver — What's new")
  const search = useSearch({ from: "/updates" })
  const navigate = useNavigate({ from: "/updates" })
  const isWide = useMediaQuery("(min-width: 64rem)")
  const selected = parseTags(search.tags)
  const all = sortedAnnouncements()
  const entries = selected.length ? all.filter((a) => selected.includes(a.tag)) : all
  const counts = new Map(TAG_IDS.map((t) => [t, all.filter((a) => a.tag === t).length]))
  const tagList = TAG_IDS.filter((t) => counts.get(t))

  const setTags = (next: string[]) =>
    navigate({ search: next.length ? { tags: next.join(",") } : {}, replace: true })
  const toggleTag = (t: string) =>
    setTags(selected.includes(t as TagId) ? selected.filter((x) => x !== t) : [...selected, t])

  return (
    <SitePage
      header={
        <PageHeader>
          <PageTitle>What's new</PageTitle>
          <PageDescription>
            New features, data updates, fixes and planned maintenance for Weaver.
          </PageDescription>
        </PageHeader>
      }
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10" data-testid="updates-page">
        {/* Same facet as the Datasets page's Source filter. */}
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <DatasetFilters
            collapsible={!isWide}
            legend="Label"
            testIdPrefix="updates-tag"
            sourceList={tagList}
            selected={selected}
            counts={counts}
            onToggle={toggleTag}
            onClear={() => setTags([])}
            renderOption={(t) => (
              <>
                <span aria-hidden className={cn("size-2 rounded-full", tagDotClass(t as TagId))} />
                {TAGS[t as TagId].label}
              </>
            )}
          />
          <p className="mt-6 hidden items-center gap-1.5 text-sm text-muted-foreground lg:flex">
            <RssIcon className="size-3.5" /> RSS feed (coming later)
          </p>
        </aside>

        <ol className="min-w-0 max-w-3xl" aria-label="Updates">
          {entries.map((a) => (
            <li
              key={a.id}
              id={a.id}
              className="grid scroll-mt-6 gap-x-8 gap-y-2 border-b py-8 first:pt-0 last:border-b-0 sm:grid-cols-[9rem_1fr]"
            >
              <time dateTime={a.date} className="pt-0.5 text-sm font-medium text-muted-foreground">
                {formatDate(a.date)}
              </time>
              <article className="space-y-3">
                <TagBadge tag={a.tag} />
                <h2 className="text-xl">
                  <a href={`#${a.id}`} className="hover:underline">
                    {a.title}
                  </a>
                </h2>
                <AnnouncementBody body={a.body} />
              </article>
            </li>
          ))}
          {entries.length === 0 && (
            <li className="py-8 text-muted-foreground">
              No updates with these labels yet.{" "}
              <Link to="/updates" className="link">
                Show all updates
              </Link>
            </li>
          )}
        </ol>
      </div>
    </SitePage>
  )
}
