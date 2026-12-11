<script setup lang="ts">
import { useSearchStorage } from "./useSearchStorage"
import { computed, ref, useId, useTemplateRef, watchEffect } from "vue"
import { useReactiveCorpusSelection } from "@/corpora/useReactiveCorpusSelection"
import type { CqpQuery } from "@/core/cqp/cqp.types"
import { stringify } from "@/core/cqp/cqp"
import { useReactiveFilterManager } from "./useReactiveFilterManager"
import { typeAsCqp, type TypedQuery } from "@/core/search/query"

const props = defineProps<{
  query: CqpQuery | TypedQuery
  suggestedLabel?: string
}>()

const { saveSearch } = useSearchStorage()
const corpusSelection = useReactiveCorpusSelection()
const filterManager = useReactiveFilterManager()

const dropdownEl = useTemplateRef("dropdown")
const id = useId()
// TODO Prevent duplicate labels
const label = ref("")

const typedQuery = computed(() =>
  Array.isArray(props.query)
    ? typeAsCqp(stringify(filterManager.mergeToCqp(props.query), true))
    : props.query,
)

// Update label if suggestedLabel prop changes
watchEffect(() => (label.value = props.suggestedLabel || typedQuery.value.query || label.value))

// Save and close dropdown
async function save() {
  const { language, query } = typedQuery.value
  saveSearch(language, query, label.value, corpusSelection.getIds())
  const Dropdown = await import("bootstrap").then((m) => m.Dropdown)
  Dropdown.getOrCreateInstance(dropdownEl.value!).hide()
}
</script>

<template>
  <button
    type="button"
    ref="dropdown"
    class="btn btn-outline-primary dropdown-toggle"
    data-bs-toggle="dropdown"
    data-bs-auto-close="outside"
    aria-expanded="false"
  >
    {{ $t("search.compare.submit") }}
  </button>

  <div class="dropdown-menu p-2" style="width: 20em">
    <form @submit.prevent="save()">
      <p class="font-body">{{ $t("search.save.help") }}</p>
      <label :for="`${id}-text`" class="form-label">
        {{ $t("search.save.save_as") }}
      </label>
      <div class="hstack gap-2 align-items-baseline">
        <input :id="`${id}-text`" type="text" v-model="label" class="form-control" />
        <input type="submit" class="btn btn-primary" :value="$t('save')" />
      </div>
    </form>
  </div>
</template>
