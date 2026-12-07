import * as React from "react"
import { Link } from "@tanstack/react-router"
import { MegaphoneIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PAGE_CONTAINER } from "@/components/ui/page"
import { activeBanner } from "./announcementUtils"

const DISMISSED_KEY = "weaver:dismissed-announcements"

function readDismissed(): string[] {
  try {
    return JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]")
  } catch {
    return []
  }
}

/**
 * Site-wide banner for the newest announcement flagged `banner` in
 * src/content/announcements.ts. It shows until its `until` date or until the
 * visitor dismisses it; dismissals are remembered per entry, so a new banner
 * entry shows again.
 *
 * MOCKUP (W10-506).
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
      // Private mode: hide for this page view only.
    }
  }

  return (
    <div
      role="region"
      aria-label="Announcement"
      data-testid="announcement-banner"
      className="border-b border-warning/30 bg-warning/10 text-sm"
    >
      <div className={`${PAGE_CONTAINER} flex items-center gap-3 py-2`}>
        <MegaphoneIcon className="size-4 shrink-0 text-warning" aria-hidden />
        <p className="min-w-0 flex-1">
          <span className="font-medium">{entry.title}.</span>{" "}
          <Link
            to="/updates"
            hash={entry.id}
            className="font-medium whitespace-nowrap underline underline-offset-4 hover:no-underline"
          >
            Read more
          </Link>
        </p>
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mr-2 shrink-0"
          aria-label="Dismiss announcement"
          onClick={dismiss}
        >
          <XIcon />
        </Button>
      </div>
    </div>
  )
}
