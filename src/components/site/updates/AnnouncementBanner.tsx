import * as React from "react"
import { Link } from "@tanstack/react-router"
import { Megaphone, X } from "lucide-react"

import { Alert, AlertAction, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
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
    <div className="border-b bg-muted">
      <PageContainer>
        {/* A region, not Alert's default role="alert": it shouldn't interrupt screen readers on every page. */}
        <Alert
          role="region"
          aria-label="Announcement"
          data-testid="announcement-banner"
          className="rounded-none border-0 bg-transparent px-0 py-2.5 *:[svg]:text-primary"
        >
          <Megaphone />
          <AlertTitle className="font-normal">
            <span className="font-medium">{entry.title}.</span>{" "}
            <Link to="/updates" hash={entry.id} className="whitespace-nowrap">
              Read more
            </Link>
          </AlertTitle>
          <AlertAction className="top-1/2 right-0 -translate-y-1/2">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Dismiss announcement"
              data-testid="announcement-dismiss"
              onClick={dismiss}
            >
              <X />
            </Button>
          </AlertAction>
        </Alert>
      </PageContainer>
    </div>
  )
}
