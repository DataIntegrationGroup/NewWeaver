import * as React from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

export interface CheckboxFacetProps {
  /** Heading, e.g. "Source" or "Label". */
  legend: string
  /** Option values, in display order. */
  options: string[]
  selected: string[]
  /** Count shown beside each option for the current view. */
  counts: Map<string, number>
  onToggle: (value: string) => void
  onClear: () => void
  /** data-testid prefix; each option is `${testIdPrefix}-${value}`. */
  testIdPrefix: string
  /** testid for the collapsed accordion. */
  accordionTestId?: string
  /** Display for an option; defaults to the value itself. */
  renderOption?: (value: string) => React.ReactNode
  /** Fold into a closed accordion (narrow screens) so results aren't pushed down. */
  collapsible?: boolean
}

function Options({
  options,
  selected,
  counts,
  onToggle,
  testIdPrefix,
  renderOption,
}: CheckboxFacetProps) {
  return (
    <div className="flex flex-col gap-1">
      {options.map((value) => (
        <label
          key={value}
          data-testid={`${testIdPrefix}-${value}`}
          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted"
        >
          <Checkbox checked={selected.includes(value)} onCheckedChange={() => onToggle(value)} />
          <span className="flex flex-1 items-center gap-2">
            {renderOption ? renderOption(value) : value}
          </span>
          <span className="text-muted-foreground tabular-nums">{counts.get(value) ?? 0}</span>
        </label>
      ))}
    </div>
  )
}

function ClearButton({ onClear }: { onClear: () => void }) {
  return (
    <Button variant="link" size="xs" className="h-auto p-0" onClick={onClear}>
      Clear
    </Button>
  )
}

/**
 * Multi-select checkbox facet with per-option counts and a Clear link. Used by
 * the Datasets page (Source) and What's new (Label). With `collapsible` it
 * folds into a closed accordion whose trigger shows how many are on.
 */
export function CheckboxFacet(props: CheckboxFacetProps) {
  const { legend, selected, onClear, collapsible = false, accordionTestId } = props

  if (collapsible) {
    return (
      <Accordion data-testid={accordionTestId} className="rounded-lg border px-3">
        <AccordionItem value="facet">
          <AccordionTrigger className="items-center hover:no-underline">
            <span className="flex items-center gap-2">
              {legend}
              {selected.length > 0 && <Badge>{selected.length} selected</Badge>}
            </span>
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-2">
            {selected.length > 0 && (
              <div className="px-2">
                <ClearButton onClear={onClear} />
              </div>
            )}
            <Options {...props} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    )
  }

  return (
    <fieldset className="-mx-2 flex flex-col gap-2">
      <div className="flex items-center justify-between px-2">
        <legend className="text-sm font-medium">{legend}</legend>
        {selected.length > 0 && <ClearButton onClear={onClear} />}
      </div>
      <Options {...props} />
    </fieldset>
  )
}
