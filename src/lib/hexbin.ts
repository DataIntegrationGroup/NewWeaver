/** Client-side hexagon binning of point features, colored by the net share of an up vs. down category. */
import type { Feature, FeatureCollection, Polygon, Position } from "geojson"

/** A category the hexes count, by its exact field value. */
export interface HexClass {
  value: string
  label: string
  color: string
}

/** How to bin a dataset's points: `up` and `down` pull a hex's color their way; `neutral` only dilutes it. */
export interface HexbinSpec {
  field: string
  up: HexClass
  down: HexClass
  neutral: HexClass
  /** Legend caption for the hex colors. */
  title: string
}

/** A hex's counts and color, as stored on its GeoJSON feature. */
export interface HexProps {
  id: string
  up: number
  down: number
  neutral: number
  n: number
  /** (up − down) / n, from −1 to 1. */
  score: number
  color: string
}

/** On-screen hex radius in pixels, held steady across integer zooms. */
export const HEX_RADIUS_PX = 16

const SQRT3 = Math.sqrt(3)

/** Lon/lat → Web Mercator unit square (0–1, y down). */
function project([lon, lat]: Position): [number, number] {
  const s = Math.sin((lat * Math.PI) / 180)
  return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]
}

/** Web Mercator unit square → lon/lat. */
function unproject(x: number, y: number): Position {
  return [x * 360 - 180, (360 / Math.PI) * Math.atan(Math.exp((1 - 2 * y) * Math.PI)) - 90]
}

/** Fractional axial coordinates → the nearest hex. */
function hexRound(q: number, r: number): [number, number] {
  const s = -q - r
  let rq = Math.round(q)
  let rr = Math.round(r)
  const rs = Math.round(s)
  const dq = Math.abs(rq - q)
  const dr = Math.abs(rr - r)
  const ds = Math.abs(rs - s)
  if (dq > dr && dq > ds) rq = -rr - rs
  else if (dr > ds) rr = -rq - rs
  return [rq, rr]
}

/** A pointy-top hex ring around axial (q, r) at radius `size`, as lon/lat. */
function hexRing(q: number, r: number, size: number): Position[] {
  const cx = size * SQRT3 * (q + r / 2)
  const cy = size * 1.5 * r
  const ring: Position[] = []
  for (let i = 0; i <= 6; i++) {
    const a = (Math.PI / 180) * (60 * (i % 6) - 30)
    ring.push(unproject(cx + size * Math.cos(a), cy + size * Math.sin(a)))
  }
  return ring
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = rgb(a)
  const [br, bg, bb] = rgb(b)
  const c = (x: number, y: number) => Math.round(x + (y - x) * t)
  return `rgb(${c(ar, br)},${c(ag, bg)},${c(ab, bb)})`
}

/** Color for a net score: `down` at −1, `neutral` at 0, `up` at 1. */
export function hexColor(spec: HexbinSpec, score: number): string {
  return score >= 0
    ? mix(spec.neutral.color, spec.up.color, score)
    : mix(spec.neutral.color, spec.down.color, -score)
}

/** Bin `fc`'s points into hexes sized for `zoom`; points in none of the spec's classes are skipped. */
export function hexbin(
  fc: FeatureCollection,
  spec: HexbinSpec,
  zoom: number
): FeatureCollection<Polygon, HexProps> {
  const size = HEX_RADIUS_PX / (512 * 2 ** Math.floor(zoom))
  const cells = new Map<string, { q: number; r: number; up: number; down: number; neutral: number }>()
  for (const f of fc.features) {
    if (f.geometry?.type !== "Point") continue
    const v = f.properties?.[spec.field]
    const cls = v === spec.up.value ? "up" : v === spec.down.value ? "down" : v === spec.neutral.value ? "neutral" : undefined
    if (!cls) continue
    const [x, y] = project(f.geometry.coordinates)
    const [q, r] = hexRound((SQRT3 / 3 * x - y / 3) / size, ((2 / 3) * y) / size)
    const key = `${q},${r}`
    let cell = cells.get(key)
    if (!cell) cells.set(key, (cell = { q, r, up: 0, down: 0, neutral: 0 }))
    cell[cls]++
  }
  const features: Feature<Polygon, HexProps>[] = []
  for (const [id, c] of cells) {
    const n = c.up + c.down + c.neutral
    const score = (c.up - c.down) / n
    features.push({
      type: "Feature",
      geometry: { type: "Polygon", coordinates: [hexRing(c.q, c.r, size)] },
      properties: { id, up: c.up, down: c.down, neutral: c.neutral, n, score, color: hexColor(spec, score) },
    })
  }
  return { type: "FeatureCollection", features }
}
