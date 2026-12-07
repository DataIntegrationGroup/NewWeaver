import { Link, useLocation } from "@tanstack/react-router"
import { TopNav } from "@/components/top-nav"
import { ModeToggle } from "@/components/mode-toggle"
import { AnnouncementBanner } from "./updates/AnnouncementBanner"
import { UpdatesMenu } from "./updates/UpdatesMenu"

const NAV = [
  { href: "/", label: "Home" },
  { href: "/datasets", label: "Datasets" },
  { href: "/map", label: "Map" },
  { href: "/about", label: "About" },
  { href: "/help", label: "Help" },
]

const TEST_IDS: Record<string, string> = Object.fromEntries(
  NAV.map((item) => [item.href, `nav-${item.label.toLowerCase()}`])
)

const BRAND = (
  <span className="flex items-baseline gap-2">
    Weaver
    {/* Hidden on phones, where it would wrap beside the header buttons. */}
    <span className="hidden text-sm font-normal text-muted-foreground sm:inline">
      New Mexico Water Data
    </span>
  </span>
)

/** Shared top navigation for the content pages and the map. */
export function SiteHeader() {
  const { pathname } = useLocation()
  return (
    <>
      <AnnouncementBanner />
      <TopNav
        brand={BRAND}
        links={NAV}
        pathname={pathname}
        // TopNav marks the current link itself (prefix match, so /datasets/x
        // still marks Datasets); `exact` stops the router from also marking "/"
        // current on every page. Spread rather than pass `children`: the desktop
        // links leave it unset so NavigationMenuLink can supply the label, and
        // an explicit undefined would win the prop merge and blank it.
        renderLink={({ href, ...props }) => (
          <Link
            to={href}
            activeOptions={{ exact: true }}
            data-testid={props.children === BRAND ? undefined : TEST_IDS[href]}
            {...props}
          />
        )}
        actions={
          <>
            <UpdatesMenu />
            <ModeToggle />
          </>
        }
      />
    </>
  )
}
