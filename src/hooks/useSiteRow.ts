import { useQuery } from "@tanstack/react-query"

import { featuresClient } from "@/clients/ogcFeatures"
import { DIE_FEATURES_BASE_URL } from "@/config"
import { normalizeDieProps } from "@/lib/dieProps"

/** One site's row in a DIE collection, normalized; undefined when the collection has none. */
export async function fetchSiteRow(collectionId: string, featureId: string) {
  const fc = await featuresClient(DIE_FEATURES_BASE_URL).getItems(collectionId, {
    feature_id: featureId,
    limit: 1,
  })
  const props = fc.features[0]?.properties
  return props ? normalizeDieProps(props) : undefined
}

/** One site's row in another collection, e.g. its water-level summary on a trend dataset. */
export function useSiteRow(collectionId: string | undefined, featureId: string) {
  return useQuery({
    queryKey: ["site-row", collectionId, featureId],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => (await fetchSiteRow(collectionId!, featureId)) ?? null,
    enabled: !!collectionId,
  })
}
