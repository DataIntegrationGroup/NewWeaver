import { CheckboxFacet } from "@/components/checkbox-facet"

interface SourceFacetProps {
  sourceList: string[]
  selected: string[]
  counts: Map<string, number>
  onToggle: (source: string) => void
  onClear: () => void
  collapsible?: boolean
}

/** Source facet: any number of sources, each with its count for the current view. */
export function DatasetFilters({ sourceList, ...props }: SourceFacetProps) {
  return (
    <CheckboxFacet
      legend="Source"
      options={sourceList}
      testIdPrefix="datasets-source"
      accordionTestId="datasets-source-accordion"
      {...props}
    />
  )
}
