import { Link } from "@tanstack/react-router"

import { parseBody, type Inline } from "@/lib/announcements"

function Inlines({ content }: { content: Inline[] }) {
  return content.map((part, i) =>
    !part.href ? (
      part.text
    ) : part.href.startsWith("/") ? (
      // In-app paths use the router; a #hash rides along via `hash`.
      <Link
        key={i}
        to={part.href.split("#")[0]}
        hash={part.href.split("#")[1]}
        className="link"
      >
        {part.text}
      </Link>
    ) : (
      <a key={i} href={part.href} target="_blank" rel="noreferrer" className="link">
        {part.text}
      </a>
    )
  )
}

/** An entry's body: paragraphs, bulleted lists and links. */
export function AnnouncementBody({ body }: { body: string }) {
  return (
    <div className="space-y-3 text-muted-foreground">
      {parseBody(body).map((block, i) =>
        block.kind === "list" ? (
          <ul key={i} className="list-disc space-y-1 pl-6">
            {block.items.map((item, j) => (
              <li key={j}>
                <Inlines content={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inlines content={block.content} />
          </p>
        )
      )}
    </div>
  )
}
