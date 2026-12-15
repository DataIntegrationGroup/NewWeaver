import { useId } from "react"

import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { GROUP_ORDER, type Dataset } from "@/catalog/mapDatasets"

/** The dataset standing for its product in the picker: the first of its versions. */
function productEntry(datasets: Dataset[], d: Dataset): Dataset {
  return (d.version && datasets.find((o) => o.version?.product === d.version?.product)) || d
}

/**
 * Pick the one dataset shown on the map, from the list DIE's /collections
 * gives (catalog/mapDatasets). A grouped Select keeps every dataset one click
 * away without taking the sidebar's height; a product with versions (trend
 * periods) is listed once, with a toggle for the version. The selected
 * dataset's one-line blurb sits underneath.
 */
export function DatasetPicker({
  datasets,
  dataset,
  onChange,
  onVersionChange,
  hexes = false,
  onHexesChange,
}: {
  datasets: Dataset[]
  /** Undefined while /collections loads. */
  dataset: Dataset | undefined
  onChange: (id: string) => void
  /** Another version of the selected product, whose facets match. */
  onVersionChange: (id: string) => void
  /** The hexagon summary is on, for a dataset with a hexbin. */
  hexes?: boolean
  onHexesChange?: (on: boolean) => void
}) {
  const id = useId()
  const entries = datasets.filter((d) => productEntry(datasets, d) === d)
  const groups = GROUP_ORDER.map((group) => ({
    group,
    datasets: entries.filter((d) => d.group === group),
  })).filter((g) => g.datasets.length > 0)
  const entry = dataset && productEntry(datasets, dataset)
  const versions = dataset?.version
    ? datasets.filter((d) => d.version?.product === dataset.version?.product)
    : []
  const entryLabel = (d: Dataset) => d.version?.product ?? d.label

  return (
    <div className="space-y-3">
      <Field data-testid="dataset-picker">
        <FieldLabel htmlFor={id}>Dataset</FieldLabel>
        {dataset && entry ? (
          <Select
            items={entries.map((d) => ({ value: d.id, label: entryLabel(d) }))}
            value={entry.id}
            onValueChange={(v) => v && v !== entry.id && onChange(v)}
          >
            <SelectTrigger id={id} className="w-full" data-testid="dataset-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {groups.map(({ group, datasets }) => (
                <SelectGroup key={group}>
                  <SelectLabel>{group}</SelectLabel>
                  {datasets.map((d) => (
                    <SelectItem key={d.id} value={d.id} data-testid={`dataset-option-${d.id}`}>
                      {entryLabel(d)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Skeleton className="h-8 w-full" data-testid="dataset-select-loading" />
        )}
        {dataset && <FieldDescription>{dataset.blurb}</FieldDescription>}
      </Field>
      {dataset?.version && versions.length > 1 && (
        // No label: each button reads on its own ("Past 10 yrs"), two to a row.
        <Field data-testid="dataset-version">
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={1}
            className="grid w-full grid-cols-2"
            aria-label={dataset.version.control}
            value={[dataset.id]}
            onValueChange={(v) => v[0] && v[0] !== dataset.id && onVersionChange(v[0])}
          >
            {versions.map((d) => (
              <ToggleGroupItem
                key={d.id}
                value={d.id}
                className="flex-1"
                aria-label={d.label}
                data-testid={`dataset-version-${d.id}`}
              >
                {d.version?.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
      )}
      {dataset?.hexbin && onHexesChange && (
        <div className="space-y-2" data-testid="hex-summary">
          <Field orientation="horizontal">
            <Switch
              id={`${id}-hexes`}
              data-testid="hex-toggle"
              checked={hexes}
              onCheckedChange={onHexesChange}
            />
            <FieldContent>
              <FieldLabel htmlFor={`${id}-hexes`}>Hexagon summary</FieldLabel>
              <FieldDescription>
                Nearby wells grouped, colored by whether more are falling or rising.
              </FieldDescription>
            </FieldContent>
          </Field>
          {hexes && (
            <div className="text-xs" data-testid="hex-legend">
              <p className="mb-1 font-medium text-foreground">{dataset.hexbin.title}</p>
              <div
                className="h-2 rounded-sm ring-1 ring-black/10"
                style={{
                  background: `linear-gradient(to right, ${dataset.hexbin.down.color}, ${dataset.hexbin.neutral.color}, ${dataset.hexbin.up.color})`,
                }}
              />
              <div className="mt-0.5 flex justify-between text-[11px] text-muted-foreground">
                <span>More rising</span>
                <span>More falling</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
