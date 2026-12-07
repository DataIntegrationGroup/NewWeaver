import { useNavigate, useSearch } from "@tanstack/react-router"
import { SearchX } from "lucide-react"

import { CheckboxFacet } from "@/components/checkbox-facet"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { PageDescription, PageHeader, PageTitle } from "@/components/ui/page"
import { TAGS, type TagId } from "@/content/announcements"
import { useDocumentTitle } from "@/hooks/useDocumentTitle"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import {
  filterByTags,
  formatAnnouncementDate,
  isTagId,
  parseTags,
  sortAnnouncements,
} from "@/lib/announcements"
import { SitePage } from "../SitePage"
import { AnnouncementBody } from "./AnnouncementBody"
import { TagBadge, TagDot } from "./TagBadge"

const TAG_IDS = Object.keys(TAGS) as TagId[]

/**
 * What's new: announcements and changelog entries from
 * src/content/announcements.ts, newest first, filterable by label. The
 * selection lives in the URL (?tags=data,fix) so a filtered view can be shared.
 */
export function UpdatesPage() {
  useDocumentTitle("Weaver — What's new")
  const search = useSearch({ from: "/updates" })
  const navigate = useNavigate({ from: "/updates" })
  const isWide = useMediaQuery("(min-width: 64rem)")

  const selected = parseTags(search.tags)
  const all = sortAnnouncements()
  const entries = filterByTags(all, selected)
  const counts = new Map<string, number>(
    TAG_IDS.map((t) => [t, all.filter((a) => a.tag === t).length])
  )
  // Labels in use, plus any selected from a shared link so they can be unchecked.
  const options = TAG_IDS.filter((t) => counts.get(t) || selected.includes(t))

  const setTags = (next: TagId[]) =>
    navigate({ search: next.length ? { tags: next.join(",") } : {}, replace: true })
  const toggleTag = (value: string) => {
    if (!isTagId(value)) return
    setTags(selected.includes(value) ? selected.filter((t) => t !== value) : [...selected, value])
  }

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
      <div
        className="grid grid-cols-1 gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10"
        data-testid="updates-page"
      >
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <CheckboxFacet
            legend="Label"
            options={options}
            selected={selected}
            counts={counts}
            onToggle={toggleTag}
            onClear={() => setTags([])}
            testIdPrefix="updates-tag"
            accordionTestId="updates-tag-accordion"
            collapsible={!isWide}
            renderOption={(t) =>
              isTagId(t) && (
                <>
                  <TagDot tag={t} />
                  {TAGS[t].label}
                </>
              )
            }
          />
        </aside>

        {entries.length === 0 ? (
          <Empty data-testid="updates-empty">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>No updates with these labels</EmptyTitle>
              <EmptyDescription>Pick another label or clear the filter.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => setTags([])}>
                Show all updates
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ol className="min-w-0" aria-label="Updates">
            {entries.map((a) => (
              <li
                key={a.id}
                id={a.id}
                data-testid="update-entry"
                className="grid scroll-mt-6 gap-x-8 gap-y-2 border-b py-8 first:pt-0 last:border-b-0 sm:grid-cols-[9rem_1fr]"
              >
                <time dateTime={a.date} className="pt-0.5 text-sm font-medium text-muted-foreground">
                  {formatAnnouncementDate(a.date)}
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
          </ol>
        )}
      </div>
    </SitePage>
  )
}
