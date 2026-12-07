import * as React from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"

import { ANNOUNCEMENTS, TAGS, type Announcement, type TagId } from "@/content/announcements"

/** Each label's dot color, from theme tokens only. */
const DOT_CLASS: Record<(typeof TAGS)[TagId]["tone"], string> = {
  primary: "bg-primary",
  success: "bg-success",
  info: "bg-info",
  data: "bg-chart-2",
  muted: "bg-muted-foreground",
  warning: "bg-warning",
}

export function tagDotClass(tag: TagId) {
  return DOT_CLASS[TAGS[tag].tone]
}

/** The label as an upstream Badge; the color sits in a dot so text keeps full contrast. */
export function TagBadge({ tag, className }: { tag: TagId; className?: string }) {
  return (
    <Badge variant="outline" className={className}>
      <span aria-hidden className={cn("size-1.5 rounded-full", tagDotClass(tag))} />
      {TAGS[tag].label}
    </Badge>
  )
}

/** Newest first. */
export function sortedAnnouncements(): Announcement[] {
  return [...ANNOUNCEMENTS].sort((a, b) => b.date.localeCompare(a.date))
}

/** Parse YYYY-MM-DD as a local date so it doesn't shift a day in US time zones. */
function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(iso: string) {
  return parseDate(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

/** The newest banner entry still in its window, if any. */
export function activeBanner(today = new Date()): Announcement | undefined {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return sortedAnnouncements().find(
    (a) => a.banner && parseDate(a.banner.until) >= start
  )
}

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g

/** Inline text with [text](url) links. In-app paths use the router. */
function Inline({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(LINK_RE)) {
    const [whole, label, href] = m
    if (m.index > last) parts.push(text.slice(last, m.index))
    parts.push(
      href.startsWith("/") ? (
        <Link key={m.index} to={href} className="link">
          {label}
        </Link>
      ) : (
        <a key={m.index} href={href} target="_blank" rel="noreferrer" className="link">
          {label}
        </a>
      )
    )
    last = m.index + whole.length
  }
  parts.push(text.slice(last))
  return <>{parts}</>
}

/** Render an entry body: paragraphs, "- " lists and links. */
export function AnnouncementBody({ body }: { body: string }) {
  return (
    <div className="space-y-3 text-muted-foreground">
      {body
        .trim()
        .split(/\n\s*\n/)
        .map((block, i) => {
          const lines = block.split("\n")
          if (lines.every((l) => l.startsWith("- "))) {
            return (
              <ul key={i} className="list-disc space-y-1 pl-6">
                {lines.map((l, j) => (
                  <li key={j}>
                    <Inline text={l.slice(2)} />
                  </li>
                ))}
              </ul>
            )
          }
          return (
            <p key={i}>
              <Inline text={block} />
            </p>
          )
        })}
    </div>
  )
}
