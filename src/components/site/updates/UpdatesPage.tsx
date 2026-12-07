import { Link, useNavigate, useSearch } from "@tanstack/react-router"
import { RssIcon } from "lucide-react"
import { cn } from "cn"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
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
          <ToggleGroup
            aria-label="Filter by label"
            variant="outline"
            spacing={1}
            value={[tag ?? "all"]}
            onValueChange={(v) => {
              const next = v[0] as TagId | "all" | undefined
              setTag(next && next !== "all" ? next : undefined)
            }}
            className="-mx-1 w-auto overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:items-stretch lg:overflow-visible lg:px-0"
          >
            <FilterItem value="all" count={all.length}>
              All updates
            </FilterItem>
            {TAG_IDS.filter((t) => counts[t] > 0).map((t) => (
              <FilterItem key={t} value={t} count={counts[t]} dotClass={tagDotClass(t)}>
                {TAGS[t].label}
              </FilterItem>
            ))}
          </ToggleGroup>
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

function FilterItem({
  value,
  count,
  dotClass,
  children,
}: {
  value: string
  count: number
  dotClass?: string
  children: React.ReactNode
}) {
  return (
    <ToggleGroupItem
      value={value}
      className="shrink-0 justify-start gap-2 text-muted-foreground aria-pressed:border-primary aria-pressed:text-foreground lg:w-full"
    >
      <span
        aria-hidden
        className={cn("size-2 shrink-0 rounded-full", dotClass ?? "bg-muted-foreground")}
      />
      <span className="flex-1 text-left">{children}</span>
      <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
    </ToggleGroupItem>
  )
}
