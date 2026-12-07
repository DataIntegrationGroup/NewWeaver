import * as React from "react"
import { Link } from "@tanstack/react-router"
import { Megaphone, X } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item"
import { PageContainer } from "@/components/ui/page"
import { activeBanner } from "@/lib/announcements"

const DISMISSED_KEY = "weaver-dismissed-announcements"

function readDismissed(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []
  } catch {
    return []
  }
}

/**
 * Site-wide strip above the nav for the newest entry flagged `banner`, shown
 * through its `until` date or until dismissed. Dismissals are kept per entry,
 * so a later banner still shows.
 */
export function AnnouncementBanner() {
  const entry = activeBanner()
  const [dismissed, setDismissed] = React.useState(readDismissed)

  if (!entry || dismissed.includes(entry.id)) return null

  const dismiss = () => {
    const next = [...dismissed, entry.id]
    setDismissed(next)
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next))
    } catch {
      // Private mode: hidden for this page view only.
    }
  }

  return (
    <section aria-label="Announcement" className="border-b bg-muted" data-testid="announcement-banner">
      <PageContainer>
        <Item size="sm" className="flex-nowrap px-0">
          <ItemMedia variant="icon" className="text-primary">
            <Megaphone />
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle>{entry.title}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <Link
              to="/updates"
              hash={entry.id}
              className={buttonVariants({ variant: "link", size: "sm" })}
            >
              Read more
            </Link>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Dismiss announcement"
              data-testid="announcement-dismiss"
              onClick={dismiss}
            >
              <X />
            </Button>
          </ItemActions>
        </Item>
      </PageContainer>
    </section>
  )
}
