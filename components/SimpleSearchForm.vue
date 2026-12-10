<template>
  <div
    id="search-properties"
    class="mx-auto mb-6 mt-4 w-full px-1.5 pb-6 pt-8 sm:mt-12 sm:px-2 md:px-4 lg:mt-20 lg:max-w-5xl lg:px-6 xl:px-0"
    role="region"
    aria-labelledby="search-properties-heading">
    <h2
      id="search-properties-heading"
      class="mx-auto mb-2.5 w-fit rounded-2xl bg-white/70 px-4 py-1.5 text-center text-lg font-semibold leading-loose text-slate-700 sm:mb-6 sm:text-2xl md:mb-8">
      {{ t('simpleSearch.searchHeading') }}
    </h2>

    <form
      class="mx-auto mb-16 mt-6 grid w-full grid-cols-12 gap-2.5 rounded-xl border border-slate-300 bg-slate-100/80 px-3 py-2 shadow-md sm:mt-8 sm:px-4 md:rounded-3xl xl:grid-cols-36 xl:px-4"
      @submit.prevent="handleSearch">
      <div class="col-span-12 mt-0.5 min-w-0 pb-1 sm:col-span-6 xl:col-span-12 xl:pb-4">
        <label
          for="search-location"
          class="block px-3 pt-2 text-base font-medium text-slate-800">
          {{ t('simpleSearch.where') }}
        </label>
        <LocationAutocomplete
          id="search-location"
          v-model="location"
          :placeholder="t('simpleSearch.location')"
          @select="destination = $event"
          @suggestions="suggestionCount = $event"
          @error="lookupFailed = $event" />
      </div>

      <div class="col-span-12 mt-0.5 min-w-0 pb-1 sm:col-span-6 xl:col-span-11 xl:pb-4">
        <DateRangePicker
          :check-in="checkInDate"
          :check-out="checkOutDate"
          @update:check-in="checkInDate = $event"
          @update:check-out="checkOutDate = $event" />
      </div>

      <div class="relative col-span-12 mt-0.5 min-w-0 pb-1 xl:col-span-9 xl:pb-4">
        <Popover
          v-slot="{ close }"
          class="relative">
          <PopoverButton
            type="button"
            class="group w-full rounded-xl text-left focus-visible:outline-none">
            <span class="block px-3 pt-2 text-base font-medium text-slate-800">
              {{ t('simpleSearch.who') }}
            </span>
            <span
              class="mt-0.5 flex items-center gap-2 rounded-xl bg-white px-3 pb-1 ring-1 ring-slate-300 group-hover:bg-sky-50 group-hover:ring-sky-300 group-focus-visible:ring-2 group-focus-visible:ring-sky-500">
              <UserPlusIcon
                class="h-6 w-6 shrink-0 text-sky-500"
                aria-hidden="true" />
              <span class="py-2 text-base text-slate-800">{{ guestSummary }}</span>
            </span>
          </PopoverButton>
          <PopoverPanel
            class="absolute right-0 top-full z-40 mt-2 w-[min(90vw,370px)] rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div
              v-for="item in guestRows"
              :key="item.key"
              class="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
              <div>
                <p class="text-base font-semibold text-slate-800">
                  {{ t(`simpleSearch.${item.key}`) }}
                </p>
                <p class="text-sm text-slate-500">{{ t(`simpleSearch.${item.key}Detail`) }}</p>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  :aria-label="
                    t('simpleSearch.removeGuest', { category: t(`simpleSearch.${item.key}`) })
                  "
                  :disabled="guestCounts[item.key] <= (item.key === 'adults' ? 1 : 0)"
                  class="h-10 w-10 rounded-full border border-slate-300 text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600 disabled:opacity-30"
                  @click="guestCounts[item.key]--">
                  −
                </button>
                <output
                  role="status"
                  class="w-5 text-center text-base tabular-nums"
                  :aria-label="
                    t('simpleSearch.guestQuantity', {
                      count: guestCounts[item.key],
                      category: t(`simpleSearch.${item.key}`),
                    })
                  ">
                  {{ guestCounts[item.key] }}
                </output>
                <button
                  type="button"
                  :aria-label="
                    t('simpleSearch.addGuest', { category: t(`simpleSearch.${item.key}`) })
                  "
                  :disabled="guestCounts[item.key] >= 30"
                  class="h-10 w-10 rounded-full border border-slate-300 text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600 disabled:opacity-30"
                  @click="guestCounts[item.key]++">
                  +
                </button>
              </div>
            </div>
            <p class="mt-3 text-xs text-slate-600">{{ t('simpleSearch.serviceAnimalNote') }}</p>
            <button
              type="button"
              class="mt-4 rounded-lg px-4 py-2 text-sm font-semibold text-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600"
              @click="close()">
              {{ t('simpleSearch.done') }}
            </button>
          </PopoverPanel>
        </Popover>
      </div>

      <div
        class="col-span-12 mt-2 flex items-center justify-center pb-4 sm:mt-4 xl:col-span-4 xl:mt-0 xl:items-end">
        <button
          type="submit"
          class="accessiblebutton !w-full !rounded-2xl !px-3 !py-2 !text-lg">
          {{ $t('search.button') }}
        </button>
      </div>
      <p
        v-if="errorMessage"
        role="alert"
        class="col-span-12 px-3 text-sm font-medium text-red-700">
        {{ errorMessage }}
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import UserPlusIcon from '@heroicons/vue/24/outline/UserPlusIcon'
import DateRangePicker from './DateRangePicker.vue'
import LocationAutocomplete from './LocationAutocomplete.vue'
import type { SearchDestination } from '@/utils/searchDestination'

const { t } = useI18n()
const emit = defineEmits<{
  search: [
    criteria: {
      destination: SearchDestination
      checkIn: string
      checkOut: string
      adults: number
      children: number
      infants: number
      pets: number
    },
  ]
}>()
const location = ref('')
const destination = ref<SearchDestination | null>(null)
const suggestionCount = ref(0)
const lookupFailed = ref(false)
const checkInDate = ref('')
const checkOutDate = ref('')
const errorMessage = ref('')
type GuestKey = 'adults' | 'children' | 'infants' | 'pets'
const guestCounts = reactive<Record<GuestKey, number>>({
  adults: 1,
  children: 0,
  infants: 0,
  pets: 0,
})
const guestRows: { key: GuestKey }[] = [
  { key: 'adults' },
  { key: 'children' },
  { key: 'infants' },
  { key: 'pets' },
]
const guestSummary = computed(() => {
  const total = guestCounts.adults + guestCounts.children
  const extras = [
    guestCounts.infants ? t('simpleSearch.infantsCount', { count: guestCounts.infants }) : '',
    guestCounts.pets ? t('simpleSearch.petsCount', { count: guestCounts.pets }) : '',
  ].filter(Boolean)
  return [t('simpleSearch.guestsCount', { count: total }), ...extras].join(' · ')
})
function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function handleSearch() {
  errorMessage.value = ''
  if (!location.value.trim()) {
    errorMessage.value = t('simpleSearch.errorDestination')
    return
  }
  let dest = destination.value
  if (!dest) {
    if (lookupFailed.value) {
      errorMessage.value = t('simpleSearch.lookupFailed')
      return
    }
    if (suggestionCount.value > 0) {
      errorMessage.value = t('simpleSearch.pickSuggestion')
      return
    }
    dest = {
      id: `freeform:${location.value.trim()}`,
      label: location.value.trim(),
      type: 'unknown',
      source: 'freeform',
    }
  }
  if (!checkInDate.value || !checkOutDate.value) {
    errorMessage.value = t('simpleSearch.errorDates')
    return
  }
  if (checkInDate.value < dateKey(new Date())) {
    errorMessage.value = t('simpleSearch.errorPast')
    return
  }
  if (checkOutDate.value <= checkInDate.value) {
    errorMessage.value = t('simpleSearch.errorOrder')
    return
  }
  emit('search', {
    destination: dest,
    checkIn: checkInDate.value,
    checkOut: checkOutDate.value,
    adults: guestCounts.adults,
    children: guestCounts.children,
    infants: guestCounts.infants,
    pets: guestCounts.pets,
  })
}
</script>
