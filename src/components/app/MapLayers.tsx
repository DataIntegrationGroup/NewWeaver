import { useMemo } from "react"
import type { FeatureCollection, Polygon } from "geojson"

import { pointInAnyShape } from "@/lib/geo"
import { Source, Layer } from "@/components/ui/map"
import type { LayerProps } from "@/components/ui/map"
import type { HeatmapSpec, LayerConfig } from "@/catalog/layers"

/** Render-layer id (the MapLibre layer that receives feature clicks) for a layer. */
export function renderLayerId(layer: LayerConfig): string {
  return `${layer.id}-render`
}

/** `#rrggbb` → `rgba(r,g,b,a)`. */
function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

/** A density heatmap of one category, transparent at its edges and gone by zoom 11. */
function heatmapLayer(h: HeatmapSpec) {
  return (
    <Layer
      key={h.id}
      {...({
        id: h.id,
        type: "heatmap",
        filter: h.filter,
        paint: {
          "heatmap-weight": 1,
          "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 4, 0.6, 10, 1.6],
          "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 4, 10, 8, 22, 11, 36],
          "heatmap-color": [
            "interpolate",
            ["linear"],
            ["heatmap-density"],
            0, rgba(h.color, 0),
            0.1, rgba(h.color, 0.3),
            0.3, rgba(h.color, 0.5),
            0.6, rgba(h.color, 0.7),
            1, rgba(h.color, 0.9),
          ],
          "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 8, 0.95, 11, 0],
        },
      } as unknown as LayerProps)}
    />
  )
}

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
}: {
  layer: LayerConfig
  fc: FeatureCollection
  shapes?: Polygon[]
  selectedFeatureId?: string
}) {
  // Key on geometry, not identity/length, so dragging a vertex (same count)
  // still recomputes the clip.
  const shapesKey = shapes?.length ? JSON.stringify(shapes.map((s) => s.coordinates)) : ""
  const clipped = useMemo(
    () =>
      shapes?.length
        ? { ...fc, features: fc.features.filter((f) => pointInAnyShape(f, shapes)) }
        : fc,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- shapes compared via shapesKey
    [fc, shapesKey]
  )
  return (
    <Source id={layer.id} type="geojson" data={clipped}>
      {layer.heatmaps?.map(heatmapLayer)}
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
  )
}
