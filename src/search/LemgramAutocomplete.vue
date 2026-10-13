<script setup lang="ts">
import AutocompleteInput from "@/components/AutocompleteInput.vue"
import { getLemgrams, type LemgramCount } from "@/core/services/lexicons"
import { corpusSelection } from "@/core/corpora/corpusListing"
import { Lemgram } from "@/core/lemgram"
import { useDebounceFn } from "@vueuse/core"
import { isEqual, memoize } from "lodash-es"
import { ref, watch } from "vue"
import { useI18n } from "vue-i18n"

export type LemgramAutocompleteModel = { type: "lemgram" | "word"; value: string }

const { t } = useI18n()

const model = defineModel<LemgramAutocompleteModel>({ required: true })

const props = defineProps<{
  count?: boolean
  morphologies?: string[]
  /** Report as invalid if no autocompleted value is selected */
  required?: boolean
  size?: number
}>()

/** Text in the form input */
const input = ref<string | LemgramCount>(
  model.value.type == "lemgram" ? { lemgram: model.value.value, count: -1 } : model.value.value,
)

/** Try to format a value as a lemgram */
const valueToString = (value: string | LemgramCount) => {
  // The value can be a selected LemgramCount object, a lemgram id string or any other string
  const str = typeof value == "string" ? value : value.lemgram
  return Lemgram.parse(str)?.toString(t) || str
}

// Update inner model if outer model is changed
watch(model, () => {
  const newValue =
    model.value.type == "lemgram" ? { lemgram: model.value.value, count: -1 } : model.value.value
  if (!isEqual(input.value, newValue)) input.value = newValue
})

// Emit raw or lemgram value
watch(input, () => {
  model.value =
    typeof input.value == "string"
      ? { type: "word", value: input.value }
      : { type: "lemgram", value: input.value.lemgram }
})

/** Load suggestions and cache results */
const loadMemoized = memoize(
  async (input: string) => {
    if (!input.trim()) return []
    // Fetch lemgrams and counts
    const morphologies = props.morphologies || []
    const data = await getLemgrams(input, morphologies, corpusSelection.getIds(), props.count)
    // Get top 100
    const top = data.sort((a, b) => b.count - a.count).slice(0, 100)
    // Shape options
    return top.map((item) => ({ key: item.lemgram, value: item }))
  },
  // Include corpus selection in cache key
  (input) => `${corpusSelection.getIds()},${input}`,
)

/** Load cached suggestions, debounced to reduce network load and visual disruption */
const loadSuggestions = useDebounceFn(loadMemoized, 500)
</script>

<template>
  <div>
    <AutocompleteInput :loadSuggestions :size :valueToString v-model="input" :required>
      <template v-slot:item="{ select, value }">
        <a
          class="dropdown-item d-flex justify-content-between align-items-baseline gap-2"
          href="#"
          :class="{ active: value.lemgram == model.value, zero: !value.count }"
          @click.prevent="select(value)"
        >
          <span v-html="Lemgram.parse(value.lemgram)?.toHtml($t) || value.lemgram" />
          <!-- Count is -1 if counting is disabled -->
          <span v-if="value.count > 0" class="badge text-secondary-inactive">
            {{ $n(value.count) }}
          </span>
        </a>
      </template>
    </AutocompleteInput>
  </div>
</template>

<style scoped>
.dropdown-item.zero {
  color: var(--bs-dropdown-link-disabled-color);
}
.dropdown-item.zero.active {
  background-color: var(--bs-primary-bg-subtle);
}
</style>
