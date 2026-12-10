<template>
  <div
    ref="pickerRoot"
    class="w-full text-base text-slate-800">
    <div
      class="sticky top-0 z-10 mb-4 flex items-center justify-between gap-3 bg-white pb-2">
      <h2
        v-if="stage === 'months'"
        class="text-lg font-medium">
        {{ t('simpleSearch.chooseMonth') }}
      </h2>
      <button
        v-else
        type="button"
        class="flex items-center gap-1 rounded-lg px-2 py-1 text-base text-sky-700 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600"
        @click="returnToMonths">
        <ChevronLeftIcon
          class="h-4 w-4 shrink-0"
          aria-hidden="true" />
        {{ t('simpleSearch.allMonths') }}
      </button>
      <button
        type="button"
        class="rounded-lg px-2 py-1 text-base text-sky-700 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600"
        @click="$emit('cancel')">
        {{ t('simpleSearch.close') }}
      </button>
    </div>

    <template v-if="stage === 'months'">
      <div
        role="group"
        class="grid grid-cols-4 gap-2 xl:gap-2.5 sm:grid-cols-7 xl:grid-cols-[repeat(13,minmax(0,1fr))]"
        :aria-label="t('simpleSearch.chooseMonth')">
        <button
          v-for="month in visibleMonths"
          :key="month.key"
          type="button"
          class="min-h-14 rounded-xl border border-slate-300 bg-slate-50 px-1 py-2 text-center hover:bg-sky-50 hover:border-2 hover:border-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:opacity-40"
          :disabled="month.disabled"
          :aria-label="month.full"
          @click="chooseMonth(month.index)">
          <span class="block font-medium">{{ month.short }}</span>
          <span class="block text-xs text-slate-600">{{ month.year }}</span>
        </button>
        <button
          type="button"
          :aria-label="t('simpleSearch.more')"
          class="flex min-h-14 items-center justify-center gap-1 rounded-xl border border-sky-200 px-1 text-base font-medium text-sky-700 hover:bg-sky-50 hover:border-2 hover:border-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600 disabled:opacity-40"
          :disabled="!canMore"
          @click="windowStart += 6">
          <span class="xl:hidden">{{ t('simpleSearch.more') }}</span>
          <ChevronRightIcon
            class="h-4 w-4 shrink-0 xl:h-5 xl:w-5"
            aria-hidden="true" />
        </button>
      </div>
      <button
        v-if="windowStart > 0"
        type="button"
        class="mt-3 flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50 hover:border-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600"
        @click="windowStart = Math.max(0, windowStart - 6)">
        <ChevronLeftIcon
          class="h-4 w-4 shrink-0"
          aria-hidden="true" />
        {{ t('simpleSearch.earlier') }}
      </button>
    </template>

    <template v-else>
      <div class="mb-4 grid grid-cols-12 items-end gap-6">
        <div
          class="hidden sm:col-span-3 sm:block"
          aria-hidden="true" />
        <div class="col-span-12 sm:col-span-6">
          <div class="grid grid-cols-2 text-center">
            <span class="mb-1 block text-xs uppercase tracking-wide text-slate-500">
              {{ t('simpleSearch.checkIn') }}
            </span>
            <span class="mb-1 block text-xs uppercase tracking-wide text-slate-500">
              {{ t('simpleSearch.checkOut') }}
            </span>
          </div>
          <div
            class="grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
            <div
              class="px-3 py-2 text-center text-lg"
              :class="selecting === 'in' ? 'rounded-l-xl ring-2 ring-inset ring-sky-500' : ''">
              <span :class="checkIn ? 'font-semibold text-slate-900' : 'text-slate-500'">
                {{ checkIn ? formatSelected(checkIn) : '—' }}
              </span>
            </div>
            <div
              class="px-3 py-2 text-center text-lg"
              :class="selecting === 'out' ? 'rounded-r-xl ring-2 ring-inset ring-sky-500' : ''">
              <span :class="checkOut ? 'font-semibold text-slate-900' : 'text-slate-500'">
                {{ checkOut ? formatSelected(checkOut) : '—' }}
              </span>
            </div>
          </div>
        </div>
        <div class="col-span-12 flex justify-center sm:col-span-3 sm:justify-end">
          <button
            type="button"
            :disabled="!validRange"
            class="accessiblebutton rounded-xl !text-lg px-6 py-2 disabled:cursor-not-allowed disabled:opacity-40"
            @click="$emit('done', { checkIn, checkOut })">
            {{ t('simpleSearch.done') }}
          </button>
        </div>
      </div>
      <div class="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          :aria-label="t('simpleSearch.previousMonth')"
          class="rounded-lg p-2 text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600 disabled:opacity-30"
          :disabled="displayIndex <= 0"
          @click="displayIndex--">
          <ChevronLeftIcon
            class="h-6 w-6"
            aria-hidden="true" />
        </button>
        <div class="relative flex min-h-10 flex-1 items-center justify-center gap-4 text-sm">
          <span
            v-if="nights !== null"
            class="font-medium">
            {{ nights }} {{ nights === 1 ? t('simpleSearch.night') : t('simpleSearch.nights') }}
          </span>
          <button
            type="button"
            class="rounded-lg px-3 py-2 text-sm text-slate-700 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600"
            :class="nights !== null ? 'absolute right-[10%] top-1/2 -translate-y-1/2' : ''"
            @click="clearDates">
            {{ t('simpleSearch.clearDates') }}
          </button>
        </div>
        <button
          type="button"
          :aria-label="t('simpleSearch.nextMonth')"
          class="rounded-lg p-2 text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600 disabled:opacity-30"
          :disabled="displayIndex >= maxMonthIndex"
          @click="displayIndex++">
          <ChevronRightIcon
            class="h-6 w-6"
            aria-hidden="true" />
          </button>
      </div>
      <div class="grid grid-cols-12 gap-6">
        <section
          v-for="cal in calendars"
          :key="cal.key"
          :aria-label="cal.title"
          class="col-span-12 rounded-xl border border-slate-200 bg-slate-50/50 p-3 sm:p-4 md:col-span-6"
          :class="cal.key === displayIndex ? '' : 'hidden md:block'">
          <h3
            class="mb-3 text-center font-semibold"
            aria-live="polite">
            {{ cal.title }}
          </h3>
          <div
            role="grid"
            :aria-label="cal.title"
            class="space-y-1">
            <div
              role="row"
              class="grid grid-cols-7 gap-1">
              <div
                v-for="(day, dayIndex) in weekdays"
                :key="dayIndex"
                role="columnheader"
                class="pb-2 text-center text-xs text-slate-600">
                {{ day }}
              </div>
            </div>
            <div
              v-for="(week, weekIndex) in cal.weeks"
              :key="weekIndex"
              role="row"
              class="grid grid-cols-7 gap-1">
              <div
                v-for="(cell, cellIndex) in week"
                :key="cellIndex"
                role="gridcell"
                :aria-selected="cell ? cell.key === checkIn || cell.key === checkOut : undefined"
                class="min-w-0">
                <button
                  v-if="cell"
                  type="button"
                  :data-date="cell.key"
                  :aria-label="dateAccessibleLabel(cell.key, cell.label)"
                  :disabled="cell.disabled"
                  :tabindex="cell.key === focusDate ? 0 : -1"
                  class="aspect-square min-h-9 w-full rounded-lg text-sm focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:text-slate-300"
                  :class="
                    cell.key === checkIn || cell.key === checkOut
                      ? 'bg-sky-700 font-semibold text-white'
                      : inRange(cell.key)
                        ? 'rounded-none border-y-2 border-sky-500 bg-sky-100 font-semibold text-slate-900'
                        : 'hover:bg-slate-100'
                  "
                  @click="selectDate(cell.key)"
                  @keydown="onDayKeydown($event, cell.key)">
                  {{ cell.day }}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
      <p
        class="sr-only"
        aria-live="polite">
        {{ announcement }}
      </p>
      <p
        class="sr-only"
        aria-live="polite">
        {{ selecting === 'in' ? t('simpleSearch.chooseCheckIn') : t('simpleSearch.chooseCheckOut') }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import ChevronLeftIcon from '@heroicons/vue/24/outline/ChevronLeftIcon'
import ChevronRightIcon from '@heroicons/vue/24/outline/ChevronRightIcon'

const { t, locale } = useI18n()
const pickerRoot = ref<HTMLElement | null>(null)
const props = defineProps<{
  initialCheckIn: string
  initialCheckOut: string
  maxMonths?: number
  edit?: 'in' | 'out'
}>()
const emit = defineEmits<{
  done: [dates: { checkIn: string; checkOut: string }]
  cancel: []
  clear: []
}>()
const horizon = props.maxMonths ?? 18
const now = new Date()
const base = new Date(now.getFullYear(), now.getMonth(), 1)
const today = dateKey(now)
const lastDay = dateKey(new Date(base.getFullYear(), base.getMonth() + horizon, 0))
const maxMonthIndex = horizon - 1
const checkIn = ref(props.initialCheckIn)
const checkOut = ref(props.initialCheckOut)
const selecting = ref<'in' | 'out'>(props.edit === 'out' && props.initialCheckIn ? 'out' : 'in')
const stage = ref<'months' | 'days'>(props.initialCheckIn ? 'days' : 'months')
const displayIndex = ref(
  props.initialCheckIn ? Math.max(0, Math.min(maxMonthIndex, indexFor(props.initialCheckIn))) : 0,
)
const windowStart = ref(Math.max(0, Math.floor(displayIndex.value / 6) * 6))
const focusDate = ref(props.initialCheckIn || today)
const announcement = ref('')
const weekFirstDay = computed(() => {
  try {
    return (
      ((new Intl.Locale(locale.value) as Intl.Locale & { weekInfo?: { firstDay: number } }).weekInfo
        ?.firstDay ?? 7) % 7
    )
  } catch {
    return 0
  }
})
const weekdays = computed(() =>
  Array.from({ length: 7 }, (_, i) => {
    const day = (weekFirstDay.value + i) % 7
    return new Date(2026, 10, 15 + day).toLocaleDateString(locale.value, { weekday: 'short' })
  }),
)

function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function fromKey(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
function monthAt(i: number) {
  return new Date(base.getFullYear(), base.getMonth() + i, 1)
}
function indexFor(s: string) {
  const d = fromKey(s)
  return (d.getFullYear() - base.getFullYear()) * 12 + d.getMonth() - base.getMonth()
}
function addDays(s: string, n: number) {
  const d = fromKey(s)
  d.setDate(d.getDate() + n)
  return dateKey(d)
}
function formatSelected(s: string) {
  return s
    ? fromKey(s).toLocaleDateString(locale.value, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : t('simpleSearch.chooseDate')
}
const visibleMonths = computed(() =>
  Array.from({ length: 12 }, (_, i) => {
    const index = windowStart.value + i
    const d = monthAt(index)
    return {
      index,
      key: dateKey(d),
      short: d.toLocaleDateString(locale.value, { month: 'short' }),
      year: d.getFullYear(),
      full: d.toLocaleDateString(locale.value, { month: 'long', year: 'numeric' }),
      disabled: index >= horizon,
    }
  }),
)
const canMore = computed(() => windowStart.value + 12 < horizon)
const calendars = computed(() =>
  [displayIndex.value, displayIndex.value + 1]
    .filter((i) => i < horizon)
    .map((i) => {
      const d = monthAt(i)
      const first = (d.getDay() - weekFirstDay.value + 7) % 7
      const count = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
      const cells = [
        ...Array.from({ length: first }, () => null),
        ...Array.from({ length: count }, (_, n) => {
          const dt = new Date(d.getFullYear(), d.getMonth(), n + 1)
          const key = dateKey(dt)
          return {
            key,
            day: n + 1,
            disabled: key < today || key > lastDay,
            label: dt.toLocaleDateString(locale.value, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            }),
          }
        }),
      ]
      return {
        key: i,
        title: d.toLocaleDateString(locale.value, { month: 'long', year: 'numeric' }),
        weeks: Array.from({ length: Math.ceil(cells.length / 7) }, (_, w) =>
          Array.from({ length: 7 }, (_, day) => cells[w * 7 + day] ?? null),
        ),
      }
    }),
)
const validRange = computed(
  () =>
    !!checkIn.value &&
    !!checkOut.value &&
    checkOut.value > checkIn.value &&
    checkIn.value >= today &&
    checkOut.value <= lastDay,
)
const nights = computed(() =>
  validRange.value
    ? Math.round(
        (Date.UTC(...parts(checkOut.value)) - Date.UTC(...parts(checkIn.value))) / 86400000,
      )
    : null,
)
function parts(s: string): [number, number, number] {
  const [y, m, d] = s.split('-').map(Number)
  return [y, m - 1, d]
}
function inRange(s: string) {
  return !!checkIn.value && !!checkOut.value && s > checkIn.value && s < checkOut.value
}
function chooseMonth(i: number) {
  displayIndex.value = i
  stage.value = 'days'
  focusDate.value = dateKey(monthAt(i))
  if (i === 0 && focusDate.value < today) focusDate.value = today
  focusFirst()
}
function returnToMonths() {
  windowStart.value = Math.min(
    Math.max(0, Math.floor(displayIndex.value / 6) * 6),
    Math.max(0, horizon - 12),
  )
  stage.value = 'months'
}
function selectDate(s: string) {
  if (s < today || s > lastDay) return
  if (selecting.value === 'in' || !checkIn.value || s <= checkIn.value) {
    checkIn.value = s
    if (checkOut.value && checkOut.value <= s) checkOut.value = ''
    selecting.value = 'out'
    announcement.value = t('simpleSearch.announcedCheckIn', { date: formatSelected(s) })
  } else {
    checkOut.value = s
    announcement.value = t('simpleSearch.announcedCheckOut', {
      date: formatSelected(s),
      count: nights.value,
    })
  }
  focusDate.value = s
}
function clearDates() {
  checkIn.value = ''
  checkOut.value = ''
  selecting.value = 'in'
  announcement.value = t('simpleSearch.announcedClear')
  emit('clear')
}
function dateAccessibleLabel(key: string, dateLabel: string) {
  const suffix =
    key === checkIn.value
      ? t('simpleSearch.dateCheckIn')
      : key === checkOut.value
        ? t('simpleSearch.dateCheckOut')
        : inRange(key)
          ? t('simpleSearch.dateInRange')
          : ''
  return [dateLabel, suffix].filter(Boolean).join(', ')
}
async function focusFirst() {
  await nextTick()
  const buttons = [
    ...(pickerRoot.value?.querySelectorAll<HTMLButtonElement>('[data-date]') ?? []),
  ].filter((button) => button.getClientRects().length > 0 && !button.disabled)
  const target = buttons.find((button) => button.dataset.date === focusDate.value) ?? buttons[0]
  target?.focus()
}
async function onDayKeydown(event: KeyboardEvent, s: string) {
  let delta: number | null = null
  if (event.key === 'ArrowRight') delta = 1
  if (event.key === 'ArrowLeft') delta = -1
  if (event.key === 'ArrowDown') delta = 7
  if (event.key === 'ArrowUp') delta = -7
  if (event.key === 'Home') delta = -((fromKey(s).getDay() - weekFirstDay.value + 7) % 7)
  if (event.key === 'End') delta = 6 - ((fromKey(s).getDay() - weekFirstDay.value + 7) % 7)
  if (event.key === 'PageDown' || event.key === 'PageUp') {
    event.preventDefault()
    const n = event.key === 'PageDown' ? 1 : -1
    const d = fromKey(s)
    const wanted = d.getDate()
    d.setDate(1)
    d.setMonth(d.getMonth() + n)
    d.setDate(Math.min(wanted, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
    const next = dateKey(d)
    if (next >= today && next <= lastDay) {
      displayIndex.value = Math.max(0, Math.min(maxMonthIndex, indexFor(next)))
      focusDate.value = next
      await focusFirst()
    }
    return
  }
  if (delta === null) return
  event.preventDefault()
  const next = addDays(s, delta)
  if (next < today || next > lastDay) return
  focusDate.value = next
  if (indexFor(next) !== displayIndex.value)
    displayIndex.value = Math.max(0, Math.min(maxMonthIndex, indexFor(next)))
  await focusFirst()
}
watch(
  () => props.initialCheckIn,
  (v) => {
    checkIn.value = v
  },
)
watch(
  () => props.initialCheckOut,
  (v) => {
    checkOut.value = v
  },
)
</script>
