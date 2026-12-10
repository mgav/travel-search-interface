# travel-search-interface

A complete, accessible **travel search UX** for Nuxt + Tailwind CSS — the
familiar *Where / When / Who / Search* pattern used by vacation-rental and
hotel sites, built with [Headless UI](https://headlessui.com) and
[Heroicons](https://heroicons.com).

**Copy-paste resource** (like shadcn/ui): drop the files into your project,
adapt freely — this is not an npm package.

![Search bar: Where / When / Who / Search](docs/screenshots/search-bar.png)

![Month picker: 12 quick-pick months with paging](docs/screenshots/month-picker.png)

![Day picker: dual-month range selection](docs/screenshots/day-picker.png)

## What's included

| Component | What it does |
|---|---|
| `SimpleSearchForm.vue` | The full search bar: location input, date range trigger, guest popover, validation, emits a `search` event with typed criteria |
| `DateRangePicker.vue` | "When" field that opens the date picker in a modal dialog |
| `DatePickerContent.vue` | Two-stage picker: **month grid** (12 quick-pick months + paging) → **day grid** (dual month view, range selection, nights count) |
| `LocationAutocomplete.vue` | Google Places destination autocomplete (optional — see below) |
| `utils/` | `googleMaps.ts` (script loader), `searchDestination.ts` (types + place-type helpers), `csp.ts` (nonce-aware script creation) |
| `i18n/en.json` | All UI strings under `simpleSearch.*` + `search.button` |
| `css/components.css` | `.accessiblebutton` / `.accessiblelink` utility classes |

## Accessibility

This is the part most search UIs skip:

- **APG date-picker grid**: roving `tabindex`, arrow keys move by day,
  `Home`/`End` jump to week edges, `PageUp`/`PageDown` move by month
- **Live-region announcements** for selections, range length, and which date
  is being picked ("Choose check-in" / "Choose check-out")
- **Real dialog semantics** — focus trap, `Esc` to close, focus returns to the
  trigger, `aria-haspopup`/`aria-expanded` on the trigger
- `aria-selected` on range endpoints, "in selected range" labels on days
- `role="alert"` form errors, labeled guest steppers (`Add one adult`, etc.)
- WCAG-AA contrast on interactive and selected states

## Requirements

- **Nuxt 3 or 4** with **Tailwind CSS**
- `@headlessui/vue` and `@heroicons/vue`
- **vue-i18n** (`@nuxtjs/i18n`) — components call `useI18n()` (auto-imported in
  Nuxt). Not using i18n? Replace the `t('simpleSearch.*')` calls with your own
  strings; they're all in `i18n/en.json` for reference.
- *(LocationAutocomplete only)* a **Google Maps API key** with the Places API
  (new) enabled

```bash
npm i @headlessui/vue @heroicons/vue
```

## Installation

1. Copy `components/` → your `components/`, `utils/` → your `utils/`,
   `types/` → your `types/`.
2. Merge `i18n/en.json` into your locale files (other locales fall back to
   English).
3. Add `css/components.css` rules to a stylesheet processed by Tailwind.
4. For `LocationAutocomplete`, expose a Maps API key via runtime config:

   ```ts
   // nuxt.config.ts
   runtimeConfig: {
     public: { googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY },
   },
   ```

## Usage

```vue
<template>
  <SimpleSearchForm @search="runSearch" />
</template>

<script setup lang="ts">
import type { SearchDestination } from '@/utils/searchDestination'

function runSearch(criteria: {
  destination: SearchDestination
  checkIn: string
  checkOut: string
  adults: number
  children: number
  infants: number
  pets: number
}) {
  // navigate to your results page / call your API
}
</script>
```

### Without Google Places

`DateRangePicker` and the guest popover have **no Google dependency** — only
`LocationAutocomplete` uses it. Swap it for any `<input v-model="location">`:
unrecognized input still searches as a `freeform` destination.

### Customizing

- **Date horizon**: `DatePickerContent` accepts `max-months` (default 18) and
  opens on a specific field via `edit="in" | "out"`
- **Colors**: everything is `sky-*`/`slate-*` Tailwind utilities — restyle in
  place
- **Strings**: all copy lives in `i18n/en.json`

## Google attribution

If you use `LocationAutocomplete`, the "Powered by Google" notice is
**required** by the Google Maps Platform Terms of Service. Don't remove it.

## License

MIT — see [LICENSE](LICENSE).
