import { useMemo } from "react"
import { useSearch, useNavigate } from "@tanstack/react-router"

import type { RegionKind } from "@/catalog/regions"
import type { GeocodeResult } from "@/lib/geocode"
import {
  decodeSelection,
  encodeSelection,
  decodeRegionRefs,
  encodeRegionRef,
  decodePlace,
  placeSearch,
  type Selection,
  type WeaverSearch,
} from "@/lib/urlState"

/**
 * Single source of truth for view state, backed by the URL. Reads the route's
 * search params and exposes typed setters that patch them — so every change
 * (dataset, extent, selection, filters) is reflected in a shareable link.
 */
export function useViewState() {
  const search = useSearch({ from: "/map" }) as WeaverSearch
  const navigate = useNavigate({ from: "/map" })

  // Discrete actions push history (so Back restores the prior view); the
  // frequent map-move updates replace it (no history spam).
  const patch = (next: Partial<WeaverSearch>, replace = false) =>
    navigate({
      search: (prev: WeaverSearch) => ({ ...prev, ...next }),
      replace,
    })

  const selection = decodeSelection(search.sel)
  const regions = decodeRegionRefs(search.regions)
  // Memoized so consumers get a stable object until the pin itself changes.
  const { place: placeLabel, pin } = search
  const place = useMemo(() => decodePlace({ place: placeLabel, pin }), [placeLabel, pin])

  return {
    search,
    selection,
    regions,
    /** The searched place, pinned on the map. */
    place,
    /** Show a dataset and clear the selection; `keepFilters` for a version with the same facets. */
    setDataset(id: string, keepFilters = false) {
      // Facets differ per dataset, so color-by and bin selections reset.
      patch({
        ds: id,
        sel: undefined,
        ...(keepFilters ? {} : { color: undefined, f: undefined }),
      })
    },
    setColorBy(facetId: string | undefined) {
      patch({ color: facetId })
    },
    /** Set one facet's ticked bin keys; empty keeps every bin. */
    setFacet(facetId: string, keys: string[]) {
      const f = { ...search.f }
      if (keys.length) f[facetId] = keys
      else delete f[facetId]
      patch({ f: Object.keys(f).length ? f : undefined })
    },
    /** Clear every filter (bins, regions, search, map view);
     *  keeps the dataset, color-by, view and selection. */
    clearFilters() {
      patch({ f: undefined, regions: undefined, q: undefined, bbox: false })
    },
    setView(lng: number, lat: number, z: number) {
      patch({ lng, lat, z }, true)
    },
    select(sel: Selection) {
      patch({ sel: encodeSelection(sel) })
    },
    clearSelection() {
      patch({ sel: undefined })
    },
    setBbox(bbox: boolean) {
      patch({ bbox })
    },
    setQuery(q: string) {
      patch({ q: q || undefined })
    },
    /** Add a region to the selection (no-op if already selected). */
    addRegion(kind: RegionKind, id: string) {
      const token = encodeRegionRef(kind, id)
      const current = search.regions ?? []
      if (current.includes(token)) return
      patch({ regions: [...current, token] })
    },
    removeRegion(kind: RegionKind, id: string) {
      const token = encodeRegionRef(kind, id)
      const current = search.regions ?? []
      patch({ regions: current.filter((t) => t !== token) })
    },
    clearRegions() {
      patch({ regions: undefined })
    },
    /** Pin a searched place, or clear it with null. */
    setPlace(r: GeocodeResult | null) {
      patch(r ? placeSearch(r) : { place: undefined, pin: undefined })
    },
  }
}
