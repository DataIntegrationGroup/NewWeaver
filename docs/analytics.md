# Analytics (PostHog)

PostHog is initialised in `src/main.tsx` only when `VITE_POSTHOG_KEY` is set, so dev and CI send nothing.

## Automatic

- **Autocapture**: clicks, form submits and inputs (values are never recorded). Use `data-testid` selectors to build Actions (e.g. `toggle-table`, `clear-filters`, `restart-tour`, `share-view`) instead of adding custom events.
- **`$pageview`**: on every TanStack Router navigation (`capture_pageview: "history_change"`). Break down by `$pathname` for per-page views.
- **`$exception`**, **`$rageclick`**, **`$web_vitals`**.

## Custom events

| Event | Properties | Fires in |
|---|---|---|
| `dataset_selected` | `dataset_id` | `AppShell.tsx`: dataset picker |
| `facet_changed` | `dataset_id`, `facet_id` | `AppShell.tsx`: a filter bin toggled |
| `color_by_changed` | `dataset_id`, `facet_id` | `AppShell.tsx`: "color by" changed |
| `region_selected` | `dataset_id`, `region_kind` | `AppShell.tsx`: region filter added |
| `filter_to_extent_toggled` | `dataset_id`, `enabled` | `AppShell.tsx`: "filter to map view" switch |
| `location_searched` | none | `AppShell.tsx`: place search located a place |
| `site_opened` | `dataset_id`, `layer_id`, `site_id` | `AppShell.tsx`: site clicked on the map |
| `draw_shape_completed` | `shape_count` | `DrawControls.tsx` |
| `export_started` | `export_kind`, `dataset_id`, `row_count` | `DatasetDownloadDialog.tsx` |
| `export_completed` | `export_kind`, `dataset_id`, `row_count` | `DatasetDownloadDialog.tsx`, `ExportDialog.tsx` |
| `export_failed` | `export_kind`, `dataset_id`, `row_count`, `error_message` | `DatasetDownloadDialog.tsx` |

`export_kind` is `sites_<format>` (map download) or `dataset_<format>` (Datasets page download).

## Privacy: place searches

Searched places can be home addresses, so they are never stored:

- `location_searched` carries no properties; don't add the label or coordinates.
- The `place` and `pin` URL params are masked in all URL properties (`custom_personal_data_properties` in `src/main.tsx`).
- The suggestion list and the pinned-place panel have `ph-no-capture`, so autocapture skips their text.
