import {
  ANNOUNCEMENTS,
  TAGS,
  type Announcement,
  type TagId,
} from "@/content/announcements"

/** Newest first; ties keep their order in the content file. */
export function sortAnnouncements(list: Announcement[] = ANNOUNCEMENTS): Announcement[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date))
}

/** Parse YYYY-MM-DD as a local date, so it doesn't shift a day west of UTC. */
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function formatAnnouncementDate(iso: string): string {
  return parseLocalDate(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

/** The newest entry whose banner window (its date through `banner.until`) includes `today`. */
export function activeBanner(
  list: Announcement[] = ANNOUNCEMENTS,
  today: Date = new Date()
): Announcement | undefined {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return sortAnnouncements(list).find(
    (a) =>
      a.banner && parseLocalDate(a.date) <= start && parseLocalDate(a.banner.until) >= start
  )
}

/** Ids in `recent` that are not in `seen`. */
export function unseenIds(recent: Announcement[], seen: string[]): string[] {
  return recent.map((a) => a.id).filter((id) => !seen.includes(id))
}

export function isTagId(value: string): value is TagId {
  return Object.hasOwn(TAGS, value)
}

/** Known label ids from a comma-joined `tags` param, deduplicated, unknowns dropped. */
export function parseTags(raw: unknown): TagId[] {
  if (typeof raw !== "string") return []
  return [...new Set(raw.split(",").map((t) => t.trim()).filter(isTagId))]
}

/** /updates search params: `tags` is comma-joined label ids, like Datasets' `sources`. */
export interface UpdatesSearch {
  tags?: string
}

export function validateUpdatesSearch(raw: Record<string, unknown>): UpdatesSearch {
  const tags = parseTags(raw.tags)
  return { tags: tags.length ? tags.join(",") : undefined }
}

export function filterByTags(list: Announcement[], tags: TagId[]): Announcement[] {
  return tags.length ? list.filter((a) => tags.includes(a.tag)) : list
}

// Body markup: paragraphs, "- " lists and [text](url) links.

export type Inline = { text: string; href?: string }
export type Block = { kind: "paragraph"; content: Inline[] } | { kind: "list"; items: Inline[][] }

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g

export function parseInline(text: string): Inline[] {
  const out: Inline[] = []
  let last = 0
  for (const m of text.matchAll(LINK_RE)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) })
    out.push({ text: m[1], href: m[2] })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}

/**
 * Blank lines separate blocks; within a block, runs of "- " lines become a
 * list and other lines a paragraph, so a list needn't be set off by a blank line.
 */
export function parseBody(body: string): Block[] {
  const blocks: Block[] = []
  for (const chunk of body.trim().split(/\n\s*\n/)) {
    let para: string[] = []
    let items: string[] = []
    const flush = () => {
      if (para.length) blocks.push({ kind: "paragraph", content: parseInline(para.join(" ")) })
      if (items.length) blocks.push({ kind: "list", items: items.map(parseInline) })
      para = []
      items = []
    }
    for (const line of chunk.split("\n").map((l) => l.trim()).filter(Boolean)) {
      if (line.startsWith("- ")) {
        if (para.length) flush()
        items.push(line.slice(2))
      } else {
        if (items.length) flush()
        para.push(line)
      }
    }
    flush()
  }
  return blocks
}

/** Body as plain text (links unwrapped), for previews. */
export function plainText(inlines: Inline[]): string {
  return inlines.map((i) => i.text).join("")
}

/** First paragraph of a body as plain text, for previews such as the popover. */
export function summary(body: string): string {
  const first = parseBody(body).find((b) => b.kind === "paragraph")
  return first && first.kind === "paragraph" ? plainText(first.content) : ""
}
