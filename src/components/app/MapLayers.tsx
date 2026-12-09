import { useMemo } from "react"
import type { FeatureCollection, Polygon } from "geojson"

import { pointInAnyShape } from "@/lib/geo"
import { hexbin } from "@/lib/hexbin"
import { Source, Layer } from "@/components/ui/map"
import type { LayerProps } from "@/components/ui/map"
import type { LayerConfig } from "@/catalog/layers"

/** Render-layer id (the MapLibre layer that receives feature clicks) for a layer. */
export function renderLayerId(layer: LayerConfig): string {
  return `${layer.id}-render`
}

/** Hex fill layer id for a layer with a hexbin. */
export function hexLayerId(layer: LayerConfig): string {
  return `${layer.id}-hex`
}

// Hexes give way to the points by zoom 11.
const HEX_MAX_ZOOM = 11

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] }

function highlightLayer(id: string, selectedFeatureId?: string) {
  if (!selectedFeatureId) return null
  return (
    <Layer
      {...({
        id: `${id}-highlight`,
        type: "circle",
        filter: ["==", ["to-string", ["get", "id"]], selectedFeatureId],
        paint: {
          "circle-radius": 9,
          "circle-color": "transparent",
          "circle-stroke-width": 3,
          "circle-stroke-color": "#111827",
        },
      } as unknown as LayerProps)}
    />
  )
}

/**
 * The map dataset's sites, already filtered by AppShell, plus the selection
 * highlight. A drawn selection hides points outside it.
 */
export function DatasetSource({
  layer,
  fc,
  shapes,
  selectedFeatureId,
  hexes: showHexes = false,
  hexFc,
  zoom = 0,
}: {
  layer: LayerConfig
  fc: FeatureCollection
  shapes?: Polygon[]
  selectedFeatureId?: string
  /** Draw the layer's hexbin beneath the points. */
  hexes?: boolean
  /** The sites the hexes count; defaults to `fc`. */
  hexFc?: FeatureCollection
  /** Integer zoom the hex grid is sized for. */
  zoom?: number
}) {
  // Key on geometry, not identity/length, so dragging a vertex (same count)
  // still recomputes the clip.
  const shapesKey = shapes?.length ? JSON.stringify(shapes.map((s) => s.coordinates)) : ""
  const clip = (c: FeatureCollection) =>
    shapes?.length ? { ...c, features: c.features.filter((f) => pointInAnyShape(f, shapes)) } : c
  // eslint-disable-next-line react-hooks/exhaustive-deps -- shapes compared via shapesKey
  const clipped = useMemo(() => clip(fc), [fc, shapesKey])
  // eslint-disable-next-line react-hooks/exhaustive-deps -- shapes compared via shapesKey
  const hexSites = useMemo(() => (hexFc ? clip(hexFc) : clipped), [hexFc, clipped, shapesKey])
  // The hex layer stays mounted and toggles visibility, so switching it on never adds it above the points.
  const hexes = useMemo(
    () =>
      showHexes && layer.hexbin
        ? hexbin(hexSites, layer.hexbin, Math.min(zoom, HEX_MAX_ZOOM))
        : EMPTY,
    [hexSites, layer.hexbin, showHexes, zoom]
  )
  return (
    <>
      {layer.hexbin && (
        <Source id={hexLayerId(layer)} type="geojson" data={hexes}>
          <Layer
            {...({
              id: hexLayerId(layer),
              type: "fill",
              maxzoom: HEX_MAX_ZOOM,
              layout: { visibility: showHexes ? "visible" : "none" },
              paint: {
                "fill-color": ["get", "color"],
                "fill-outline-color": "rgba(255,255,255,0.7)",
                // Hexes of one or two wells read lighter than well-sampled ones.
                "fill-opacity": [
                  "interpolate", ["linear"], ["zoom"],
                  9, ["interpolate", ["linear"], ["get", "n"], 1, 0.5, 5, 0.85],
                  HEX_MAX_ZOOM, 0,
                ],
              },
            } as unknown as LayerProps)}
          />
        </Source>
      )}
      <Source id={layer.id} type="geojson" data={clipped}>
        <Layer
          {...({
            id: renderLayerId(layer),
            type: layer.style.type,
            paint: layer.style.paint ?? {},
            layout: layer.style.layout ?? {},
          } as unknown as LayerProps)}
        />
        {highlightLayer(layer.id, selectedFeatureId)}
      </Source>
    </>
  )
}
