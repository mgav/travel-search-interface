<template>
  <div class="relative min-w-0">
    <button
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="pickerOpen"
      class="group w-full rounded-xl text-left focus-visible:outline-none"
      @click="openPicker">
      <span class="block px-3 pt-2 text-base font-medium text-slate-800">
        {{ t('simpleSearch.when') }}
      </span>
      <span
        class="mt-0.5 flex items-center gap-2 rounded-xl bg-white px-3 pb-1 ring-1 ring-slate-300 group-hover:bg-sky-50 group-hover:ring-sky-300 group-focus-visible:ring-2 group-focus-visible:ring-sky-500">
        <CalendarDaysIcon
          class="h-6 w-6 shrink-0 text-sky-500"
          aria-hidden="true" />
        <span
          v-if="!checkIn || !checkOut"
          class="py-2 text-base text-slate-600">
          {{ t('simpleSearch.chooseDates') }}
        </span>
        <span
          v-else
          class="min-w-0 py-2 text-base font-normal text-slate-700">
          {{ formatDateRange(checkIn, checkOut) }}
        </span>
      </span>
    </button>
    <TransitionRoot
      appear
      :show="pickerOpen"
      as="template">
      <Dialog
        as="div"
        class="relative z-[100]"
        @close="pickerOpen = false">
        <TransitionChild
          as="template"
          enter="duration-150 ease-out"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="duration-100 ease-in"
          leave-from="opacity-100"
          leave-to="opacity-0">
          <div class="fixed inset-0 bg-slate-900/50" />
        </TransitionChild>
        <div class="fixed inset-0 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-2 sm:p-6">
            <DialogPanel
              class="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6 md:max-w-3xl xl:max-w-4xl">
              <DialogTitle class="sr-only">{{ t('simpleSearch.chooseDates') }}</DialogTitle>
              <DatePickerContent
                v-if="pickerOpen"
                :key="revision"
                :initial-check-in="checkIn"
                :initial-check-out="checkOut"
                :edit="editTarget"
                :max-months="18"
                @done="
                  (dates) => {
                    commit(dates)
                    pickerOpen = false
                  }
                "
                @cancel="pickerOpen = false"
                @clear="commit({ checkIn: '', checkOut: '' })" />
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionRoot,
  TransitionChild,
} from '@headlessui/vue'
import CalendarDaysIcon from '@heroicons/vue/24/outline/CalendarDaysIcon'
import DatePickerContent from './DatePickerContent.vue'
const props = defineProps<{ checkIn: string; checkOut: string }>()
const emit = defineEmits<{
  'update:checkIn': [value: string]
  'update:checkOut': [value: string]
}>()
const { t, locale } = useI18n()
const editTarget = ref<'in' | 'out'>('in')
const pickerOpen = ref(false)
const revision = ref(0)
function openPicker() {
  editTarget.value = 'in'
  revision.value++
  pickerOpen.value = true
}
function commit(dates: { checkIn: string; checkOut: string }) {
  emit('update:checkIn', dates.checkIn)
  emit('update:checkOut', dates.checkOut)
}
const dateFormatter = computed(
  () =>
    new Intl.DateTimeFormat(locale.value, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
)
function toDate(value: string) {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}
function formatDateRange(start: string, end: string) {
  const fmt = dateFormatter.value
  return typeof fmt.formatRange === 'function'
    ? fmt.formatRange(toDate(start), toDate(end))
    : `${fmt.format(toDate(start))} – ${fmt.format(toDate(end))}`
}
</script>
