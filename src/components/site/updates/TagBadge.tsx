import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { TAGS, type TagId, type TagTone } from "@/content/announcements"

/** Each tone's dot color. Theme tokens only, so light and dark both follow index.css. */
const DOT_CLASS: Record<TagTone, string> = {
  primary: "bg-primary",
  success: "bg-success",
  info: "bg-info",
  "chart-2": "bg-chart-2",
  muted: "bg-muted-foreground",
  warning: "bg-warning",
}

/** A label's color dot. */
export function TagDot({ tag, className }: { tag: TagId; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0 rounded-full", DOT_CLASS[TAGS[tag].tone], className)}
    />
  )
}

/** A label as an outline Badge; the color is in the dot so the text keeps full contrast. */
export function TagBadge({ tag, className }: { tag: TagId; className?: string }) {
  return (
    <Badge variant="outline" className={className} data-testid="update-tag">
      <TagDot tag={tag} className="size-1.5" />
      {TAGS[tag].label}
    </Badge>
  )
}
