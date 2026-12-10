<template>
  <Combobox
    as="div"
    class="relative"
    :model-value="selection"
    nullable
    @update:model-value="onSelect">
    <div
      class="mt-0.5 flex items-center gap-2 rounded-xl bg-white px-3 pb-1 ring-1 ring-slate-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-sky-500 hover:bg-sky-50 hover:ring-sky-300">
      <MapPinIcon
        class="h-6 w-6 shrink-0 text-sky-500"
        aria-hidden="true" />
      <ComboboxInput
        :id="id"
        type="text"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        :placeholder="placeholder"
        :display-value="displayValue"
        class="w-full min-w-0 border-0 bg-transparent px-0 py-2 text-base text-slate-800 placeholder:text-slate-500 focus:ring-0"
        @change="onInputChange" />
    </div>
    <ComboboxOptions
      v-if="loading || suggestions.length || showEmpty"
      class="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
      <div
        v-if="loading"
        class="px-3 py-2 text-sm text-slate-500">
        {{ t('simpleSearch.searchingDestinations') }}
      </div>
      <div
        v-else-if="showEmpty"
        class="px-3 py-2 text-sm text-slate-500">
        {{ t('simpleSearch.noSuggestions') }}
      </div>
      <ComboboxOption
        v-for="suggestion in suggestions"
        :key="suggestion.placePrediction?.placeId"
        :value="suggestion"
        class="cursor-pointer">
        <template #default="optionSlot">
          <div
            class="px-3 py-2"
            :class="isActiveOption(optionSlot) ? 'bg-sky-50' : ''">
            <div
              class="text-sm font-medium"
              :class="isActiveOption(optionSlot) ? 'text-sky-900' : 'text-slate-800'">
              {{ mainText(suggestion) }}
            </div>
            <div class="text-xs text-slate-500">{{ secondaryText(suggestion) }}</div>
          </div>
        </template>
      </ComboboxOption>
      <div
        v-if="suggestions.length"
        class="border-t border-slate-100 px-3 py-1.5 text-right text-[11px] text-slate-400">
        {{ t('simpleSearch.poweredByGoogle') }}
      </div>
    </ComboboxOptions>
  </Combobox>
</template>

<script setup lang="ts">
/// <reference types="@types/google.maps" />
import { ref, shallowRef } from 'vue'
import { Combobox, ComboboxInput, ComboboxOptions, ComboboxOption } from '@headlessui/vue'
import MapPinIcon from '@heroicons/vue/24/outline/MapPinIcon'
import { loadGoogleMapsScript } from '@/utils/googleMaps'
import {
  coarseDestinationType,
  isDestinationPlace,
  type SearchDestination,
} from '@/utils/searchDestination'

const props = defineProps<{
  modelValue: string
  id?: string
  placeholder?: string
}>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
  select: [destination: SearchDestination | null]
  suggestions: [count: number]
  error: [failed: boolean]
}>()

const { t, locale } = useI18n()
const selection = shallowRef<google.maps.places.AutocompleteSuggestion | null>(null)
const suggestions = shallowRef<google.maps.places.AutocompleteSuggestion[]>([])
const loading = ref(false)
const showEmpty = ref(false)
let sessionToken: google.maps.places.AutocompleteSessionToken | null = null
let debounceTimer: ReturnType<typeof setTimeout> | null = null
let requestSeq = 0

function displayValue(value: unknown): string {
  const s = value as google.maps.places.AutocompleteSuggestion | null
  return s?.placePrediction?.text?.text ?? props.modelValue
}
function isActiveOption(slot: unknown): boolean {
  return (slot as { active?: boolean }).active === true
}
function mainText(s: google.maps.places.AutocompleteSuggestion): string {
  const p = s.placePrediction
  return p?.mainText?.text ?? p?.text?.text ?? ''
}
function secondaryText(s: google.maps.places.AutocompleteSuggestion): string {
  return s.placePrediction?.secondaryText?.text ?? ''
}

async function ensurePlaces() {
  if (window.google?.maps?.places?.AutocompleteSuggestion) return
  await loadGoogleMapsScript()
}

async function fetchSuggestions(q: string) {
  const seq = ++requestSeq
  loading.value = true
  emit('error', false)
  try {
    await ensurePlaces()
    sessionToken ??= new google.maps.places.AutocompleteSessionToken()
    const { suggestions: list } =
      await google.maps.places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: q,
        sessionToken,
        language: locale.value,
      })
    if (seq !== requestSeq) return
    suggestions.value = list.filter(
      (s) => s.placePrediction && isDestinationPlace(s.placePrediction.types),
    )
    showEmpty.value = suggestions.value.length === 0
    emit('suggestions', suggestions.value.length)
  } catch {
    if (seq !== requestSeq) return
    suggestions.value = []
    showEmpty.value = false
    emit('suggestions', 0)
    emit('error', true)
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

function onInputChange(event: Event) {
  const q = (event.target as HTMLInputElement).value
  emit('update:modelValue', q)
  if (selection.value) {
    selection.value = null
    emit('select', null)
  }
  if (debounceTimer) clearTimeout(debounceTimer)
  if (q.trim().length < 3) {
    requestSeq++
    suggestions.value = []
    showEmpty.value = false
    loading.value = false
    emit('suggestions', 0)
    emit('error', false)
    return
  }
  debounceTimer = setTimeout(() => fetchSuggestions(q.trim()), 300)
}

async function onSelect(value: google.maps.places.AutocompleteSuggestion | null) {
  const pred = value?.placePrediction
  selection.value = value
  suggestions.value = []
  showEmpty.value = false
  emit('suggestions', 0)
  if (!pred) {
    emit('select', null)
    return
  }
  const fallbackLabel = pred.text?.text ?? ''
  try {
    const place = pred.toPlace()
    await place.fetchFields({
      fields: ['id', 'displayName', 'location', 'viewport', 'types', 'addressComponents', 'formattedAddress'],
    })
    const country = place.addressComponents?.find((c) => c.types.includes('country'))
    const bounds = place.viewport?.toJSON()
    const label = place.formattedAddress || fallbackLabel
    emit('select', {
      id: `google:${pred.placeId}`,
      label,
      type: coarseDestinationType(place.types ?? pred.types),
      countryCode: country?.shortText ?? undefined,
      source: 'google',
      googlePlaceId: pred.placeId,
      latLng: place.location?.toJSON(),
      viewport: bounds
        ? {
            ne: { lat: bounds.north, lng: bounds.east },
            sw: { lat: bounds.south, lng: bounds.west },
          }
        : undefined,
    })
    emit('update:modelValue', label)
  } catch {
    emit('select', {
      id: `google:${pred.placeId}`,
      label: fallbackLabel,
      type: coarseDestinationType(pred.types),
      source: 'google',
      googlePlaceId: pred.placeId,
    })
    emit('update:modelValue', fallbackLabel)
  } finally {
    sessionToken = null
  }
}
</script>
