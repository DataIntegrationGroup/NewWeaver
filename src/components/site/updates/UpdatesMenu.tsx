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
import { TagBadge, formatDate, sortedAnnouncements } from "./announcementUtils"

const LAST_SEEN_KEY = "weaver:updates-last-seen"

/**
 * Megaphone button beside the theme toggle: a popover with the three newest
 * updates and a link to the full page. A dot marks updates newer than the
 * last time the visitor opened it.
 *
 * MOCKUP (W10-506).
 */
export function UpdatesMenu() {
  const recent = sortedAnnouncements().slice(0, 3)
  const newest = recent[0]?.date
  const [lastSeen, setLastSeen] = React.useState(() => {
    try {
      return localStorage.getItem(LAST_SEEN_KEY) ?? ""
    } catch {
      return ""
    }
  })
  const [open, setOpen] = React.useState(false)
  const unread = !!newest && newest > lastSeen

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (next && newest) {
      setLastSeen(newest)
      try {
        localStorage.setItem(LAST_SEEN_KEY, newest)
      } catch {
        // Private mode: the dot comes back on the next visit.
      }
    }
  }
  const close = () => setOpen(false)

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="relative"
            data-testid="updates-menu"
          />
        }
      >
        <Megaphone className="h-[1.2rem] w-[1.2rem]" />
        {unread && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-card"
          />
        )}
        <span className="sr-only">{unread ? "What's new (new updates)" : "What's new"}</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-1 p-1.5">
        <PopoverHeader className="px-2.5 pt-1.5">
          <PopoverTitle>What's new</PopoverTitle>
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
                  <span className="text-xs text-muted-foreground">{formatDate(a.date)}</span>
                </div>
                <ItemTitle>{a.title}</ItemTitle>
                <ItemDescription className="line-clamp-2">
                  {a.body.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").split("\n")[0]}
                </ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
        <Separator />
        <Item size="sm" className="hover:bg-muted" render={<Link to="/updates" onClick={close} />}>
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
