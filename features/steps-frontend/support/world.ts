import {
  setWorldConstructor,
  World,
  Before,
  After,
  BeforeAll,
  AfterAll,
  setDefaultTimeout,
} from "@cucumber/cucumber"
import { chromium, type Browser, type BrowserContext, type Page, type Route } from "playwright"
import { createServer, type ViteDevServer } from "vite"

import * as fx from "./fixtures"

setDefaultTimeout(60_000)

let server: ViteDevServer
let browser: Browser
let baseURL: string

BeforeAll(async function () {
  server = await createServer({
    configFile: "vite.config.ts",
    server: { port: 5180, strictPort: true },
    logLevel: "warn",
  })
  await server.listen()
  baseURL = `http://localhost:5180`
  browser = await chromium.launch()
})

AfterAll(async function () {
  await browser?.close()
  await server?.close()
})

// 1x1 transparent PNG — stubbed for satellite raster tiles so tests never hit
// the real Esri service.
const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNgAAIAAAUAAen63NgAAAAASUVORK5CYII=",
  "base64"
)

/** Fulfill an upstream API request from fixtures; returns false if unmatched. */
async function mockApi(route: Route): Promise<boolean> {
  const url = route.request().url()
  const json = (body: unknown) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify(body),
    })

  if (/sta\.newmexicowaterdata|st2\.newmexicowaterdata/.test(url)) {
    if (/\/Datastreams\([^)]+\)\/Observations/.test(url)) {
      // Delay so the chart's loading state is reliably observable.
      await new Promise((r) => setTimeout(r, 600))
      return json(/Datastreams\(103\)/.test(url) ? fx.OBSERVATIONS_EMPTY : fx.OBSERVATIONS_101).then(() => true)
    }
    if (/\/Locations\([^)]+\)\/Things/.test(url)) return json(fx.THINGS_WITH_DATASTREAMS).then(() => true)
    // Bernalillo agency returns a large set (> large-export threshold).
    if (/\/Locations/.test(url) && /BernCo/.test(url)) return json(fx.LOCATIONS_MANY).then(() => true)
    if (/\/Locations/.test(url)) return json(fx.LOCATIONS).then(() => true)
    return json({ value: [] }).then(() => true)
  }

  if (/features\.newmexicowaterdata/.test(url)) {
    if (/\/collections\/water_levels_summary\/items/.test(url)) return json(fx.WATER_LEVELS_ITEMS).then(() => true)
    if (/\/collections\/[^/]+\/items/.test(url)) return json({ type: "FeatureCollection", features: [] }).then(() => true)
    if (/\/collections/.test(url)) return json(fx.COLLECTIONS).then(() => true)
    return json({}).then(() => true)
  }

  // Ocotillo OGC API Features — springs carries the shared vector fixture and
  // resolves immediately (table/inspect specs read it synchronously). The
  // latest_tds_wells collection is delayed so the per-layer loading spinner is
  // observable when that layer is toggled on.
  if (/ocotillo-api\.newmexicowaterdata/.test(url)) {
    if (/\/collections\/springs\/items/.test(url)) return json(fx.WATER_LEVELS_ITEMS).then(() => true)
    if (/\/collections\/latest_tds_wells\/items/.test(url)) {
      await new Promise((r) => setTimeout(r, 400))
      return json({ type: "FeatureCollection", features: [] }).then(() => true)
    }
    if (/\/collections\/[^/]+\/items/.test(url)) return json({ type: "FeatureCollection", features: [] }).then(() => true)
    if (/\/collections/.test(url)) return json(fx.OCOTILLO_COLLECTIONS).then(() => true)
    return json({}).then(() => true)
  }

  // OSE GIS — ArcGIS REST FeatureServer. Answer the count probe, then serve
  // the aquifer-test fixture page for the actual feature query.
  if (/services2\.arcgis\.com/.test(url)) {
    if (/returnCountOnly=true/.test(url)) return json({ count: 2 }).then(() => true)
    return json(fx.OSE_AQUIFER_FC).then(() => true)
  }

  // DIE pygeoapi — the integrated water-level / chemistry products. Serve the
  // shared vector fixture for item pages so toggled layers show data offline.
  // Fixed collection list for the home dashboard's dataset count.
  if (/die-pygeoapi-[^/]*\.run\.app/.test(url)) {
    const items = /\/collections\/([^/]+)\/items/.exec(url)
    if (items) {
      const params = new URL(url).searchParams
      // Whole-collection CSV download: a header and one row per page, tagged
      // with its offset so stitching can be checked.
      if (params.get("f") === "csv") {
        return route
          .fulfill({
            status: 200,
            contentType: "text/csv",
            headers: { "access-control-allow-origin": "*" },
            body: `id,name\r\nrow-${params.get("offset") ?? 0},Well\r\n`,
          })
          .then(() => true)
      }
      // Download sizing (limit=1): report the collection's fixture row count.
      const count = fx.DIE_COUNTS[items[1]]
      if (params.get("limit") === "1" && count !== undefined) {
        return json({ ...fx.WATER_LEVELS_ITEMS, numberMatched: count }).then(() => true)
      }
      // The map's default dataset gets sites with real DIE fields so its
      // facets, legend and filters have something to bin.
      if (items[1] === "nm_waterlevels_summary") return json(fx.DIE_WATER_LEVELS).then(() => true)
      return json(fx.WATER_LEVELS_ITEMS).then(() => true)
    }
    if (/\/collections\/[^/]+\/queryables/.test(url)) return json(fx.DIE_QUERYABLES).then(() => true)
    if (/\/collections(\?|$)/.test(url)) return json(fx.DIE_COLLECTIONS).then(() => true)
    return json({}).then(() => true)
  }

  // GeoServer WFS — summary layers (arsenic, water levels, TDS). GetFeature
  // returns GeoJSON; serve the shared vector fixture so a toggled layer shows
  // data without a live network call.
  if (/\/geoserver\/wfs/.test(url)) {
    if (/request=GetFeature/i.test(url)) return json(fx.WATER_LEVELS_ITEMS).then(() => true)
    return json({}).then(() => true)
  }

  // US Census geocoder — called via JSONP (<script> tag), so fulfill with a
  // JS callback invocation, not JSON. Street addresses match (NEAR); places
  // like "Remote Mesa" and unfindable text return no match, so geocodeAddress
  // falls back to Photon (SPEC §T.T3).
  if (/geocoding\.geo\.census\.gov/.test(url)) {
    const params = new URL(url).searchParams
    const address = decodeURIComponent(params.get("address") ?? "").toLowerCase()
    const callback = params.get("callback") ?? "callback"
    const fixture =
      /no such|unfindable|xyzzy|remote|nowhere|mesa/.test(address)
        ? fx.CENSUS_NONE
        : fx.CENSUS_NEAR
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      headers: { "access-control-allow-origin": "*" },
      body: `${callback}(${JSON.stringify(fixture)})`,
    })
    return true
  }

  // Photon geocoder — return a near, far, or no-match result keyed off the
  // query text so location-search specs are deterministic (SPEC §T.T3).
  if (/photon\.komoot\.io/.test(url)) {
    const q = decodeURIComponent(
      new URL(url).searchParams.get("q") ?? ""
    ).toLowerCase()
    if (/no such|unfindable|xyzzy/.test(q)) return json(fx.PHOTON_NONE).then(() => true)
    if (/remote|nowhere|mesa/.test(q)) return json(fx.PHOTON_FAR).then(() => true)
    return json(fx.PHOTON_NEAR).then(() => true)
  }

  // Esri satellite raster tiles — stub so the satellite basemap renders without
  // a real network call.
  if (/arcgisonline\.com/.test(url)) {
    await route.fulfill({
      status: 200,
      contentType: "image/png",
      headers: { "access-control-allow-origin": "*" },
      body: TILE_PNG,
    })
    return true
  }

  return false
}

export class BrowserWorld extends World {
  context!: BrowserContext
  page!: Page
  /** Every URL the page requested — lets steps assert tiles/APIs were hit. */
  requestedUrls: string[] = []
  /** What's new scratch: the label a scenario filtered by, and the banner entry it expects. */
  lastTag?: string
  bannerId?: string

  get baseURL() {
    return baseURL
  }

  /** Open the map app (default) at an optional search string. */
  async open(search = "", { waitForSites = true } = {}) {
    await this.page.goto(`${baseURL}/map${search}`)
    await this.page.getByTestId("map").waitFor()
    // Wait for the map's load event to attach the test seam, so map steps
    // never race the WebGL init.
    await this.page.waitForFunction(
      () => typeof (window as unknown as { __weaverMap?: unknown }).__weaverMap !== "undefined"
    )
    // The legend renders once the dataset's sites have loaded.
    if (waitForSites) await this.page.getByTestId("dataset-legend").waitFor()
  }

  /** Navigate to an arbitrary path (e.g. "/", "/help"). */
  async goto(path: string) {
    await this.page.goto(`${baseURL}${path}`)
  }

  /** Open the sidebar's "Search sites" section (text filter and map-view
   *  toggle) if it isn't already. It renders once the dataset has loaded. */
  async openSiteSearch() {
    const trigger = this.page.getByTestId("filter-search-trigger")
    await trigger.waitFor()
    if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.click()
  }

  /** Inject drawn shapes via the app's test seam (no terra-draw canvas). */
  async setShapes(polygons: unknown[]) {
    await this.page.evaluate(
      (p) =>
        (window as unknown as { __weaver: { setShapes: (s: unknown[]) => void } }).__weaver.setShapes(p),
      polygons
    )
  }

  /** Select a feature via the app's test seam (deterministic, no canvas click). */
  async selectFeature(layerId: string, featureId: string) {
    await this.page.evaluate(
      ([l, f]) =>
        (window as unknown as { __weaver: { select: (s: { layerId: string; featureId: string }) => void } }).__weaver.select(
          { layerId: l, featureId: f }
        ),
      [layerId, featureId]
    )
  }
}

setWorldConstructor(BrowserWorld)

Before(async function (this: BrowserWorld, { pickle }) {
  this.context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  })
  // Suppress the first-visit onboarding tour so it can't overlap other specs; @tour scenarios keep it.
  if (!pickle.tags.some((t) => t.name === "@tour")) {
    await this.context.addInitScript(() => {
      try {
        localStorage.setItem("weaver-tour-key", "1")
      } catch {
        /* ignore */
      }
    })
  }
  this.page = await this.context.newPage()
  // Mock upstream APIs; let everything else (basemap tiles, app assets) through.
  await this.context.route("**/*", async (route) => {
    this.requestedUrls.push(route.request().url())
    if (!(await mockApi(route))) await route.continue()
  })
})

After(async function (this: BrowserWorld) {
  await this.context?.close()
})
