import { Link, useNavigate, useSearch } from "@tanstack/react-router"
import { RssIcon } from "lucide-react"
import { cn } from "cn"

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

export interface UpdatesSearch {
  tag?: TagId
}

export function validateUpdatesSearch(raw: Record<string, unknown>): UpdatesSearch {
  return {
    tag: typeof raw.tag === "string" && Object.hasOwn(TAGS, raw.tag) ? (raw.tag as TagId) : undefined,
  }
}

const TAG_IDS = Object.keys(TAGS) as TagId[]

/**
 * What's new: human-written announcements and changelog entries from
 * src/content/announcements.ts, filterable by label. The filter lives in the
 * URL (?tag=data) so a filtered view can be shared.
 *
 * MOCKUP (W10-506).
 */
export function UpdatesPage() {
  useDocumentTitle("Weaver — What's new")
  const { tag } = useSearch({ from: "/updates" })
  const navigate = useNavigate({ from: "/updates" })
  const all = sortedAnnouncements()
  const entries = tag ? all.filter((a) => a.tag === tag) : all
  const counts = Object.fromEntries(
    TAG_IDS.map((t) => [t, all.filter((a) => a.tag === t).length])
  ) as Record<TagId, number>

  const setTag = (next?: TagId) =>
    navigate({ search: next ? { tag: next } : {}, replace: true })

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
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <h2 className="mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            Filter by label
          </h2>
          <div
            role="group"
            aria-label="Filter by label"
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
          >
            <FilterButton active={!tag} onClick={() => setTag()} count={all.length}>
              All updates
            </FilterButton>
            {TAG_IDS.filter((t) => counts[t] > 0).map((t) => (
              <FilterButton
                key={t}
                active={tag === t}
                onClick={() => setTag(tag === t ? undefined : t)}
                count={counts[t]}
                dotClass={tagDotClass(t)}
              >
                {TAGS[t].label}
              </FilterButton>
            ))}
          </div>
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
              No updates with this label yet.{" "}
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

function FilterButton({
  active,
  onClick,
  count,
  dotClass,
  children,
}: {
  active: boolean
  onClick: () => void
  count: number
  dotClass?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-md border px-3 py-1.5 text-left text-sm whitespace-nowrap transition-colors lg:w-full",
        active
          ? "border-primary bg-primary/5 font-medium text-foreground"
          : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <span
        aria-hidden
        className={cn("size-2.5 shrink-0 rounded-full", dotClass ?? "bg-foreground/40")}
      />
      <span className="flex-1">{children}</span>
      <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
    </button>
  )
}
