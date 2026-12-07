import * as React from "react"
import { Link } from "@tanstack/react-router"
import { ArrowRight, Megaphone } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import {
  formatAnnouncementDate,
  sortAnnouncements,
  summary,
  unseenIds,
} from "@/lib/announcements"
import { TagBadge } from "./TagBadge"

const SEEN_KEY = "weaver-updates-seen"
const RECENT_COUNT = 3

function readSeen(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []
  } catch {
    return []
  }
}

/**
 * Megaphone button beside the theme toggle. Its popover lists the newest
 * updates and links to /updates; a dot marks updates newer than the last time
 * the visitor opened it. Seen entries are tracked by id, so two updates
 * on the same day are each marked.
 */
export function UpdatesMenu() {
  const recent = sortAnnouncements().slice(0, RECENT_COUNT)
  const [open, setOpen] = React.useState(false)
  const [seen, setSeen] = React.useState(readSeen)
  const unseen = unseenIds(recent, seen)
  const unread = unseen.length > 0

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (next && unread) {
      const nextSeen = [...seen, ...unseen]
      setSeen(nextSeen)
      try {
        localStorage.setItem(SEEN_KEY, JSON.stringify(nextSeen))
      } catch {
        // Private mode: the dot returns next visit.
      }
    }
  }
  const close = () => setOpen(false)

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <Button variant="outline" size="icon" className="relative" data-testid="updates-menu" />
        }
      >
        <Megaphone className="h-[1.2rem] w-[1.2rem]" />
        {unread && (
          <span
            aria-hidden
            data-testid="updates-unread"
            className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-card"
          />
        )}
        <span className="sr-only">{unread ? "What's new (new updates)" : "What's new"}</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-1 p-1.5" data-testid="updates-popover">
        <PopoverHeader className="px-3 pt-1.5">
          <PopoverTitle className="text-sm">What's new</PopoverTitle>
        </PopoverHeader>
        <ItemGroup>
          {recent.map((a) => (
            <Item
              key={a.id}
              size="sm"
              className="hover:bg-muted"
              render={<Link to="/updates" hash={a.id} onClick={close} />}
            >
              <ItemContent>
                <div className="flex items-center gap-2">
                  <TagBadge tag={a.tag} />
                  <span className="text-xs text-muted-foreground">
                    {formatAnnouncementDate(a.date)}
                  </span>
                </div>
                <ItemTitle>{a.title}</ItemTitle>
                <ItemDescription className="line-clamp-2">{summary(a.body)}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
        <Separator />
        <Item
          size="sm"
          className="hover:bg-muted"
          render={<Link to="/updates" onClick={close} data-testid="updates-see-all" />}
        >
          <ItemContent>
            <ItemTitle className="text-primary">
              See all updates <ArrowRight className="size-4" />
            </ItemTitle>
          </ItemContent>
        </Item>
      </PopoverContent>
    </Popover>
  )
}
