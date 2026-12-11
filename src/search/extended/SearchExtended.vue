<script lang="ts" setup>
/** Content for the Extended search tab with a query builder GUI */
import { computed, onMounted, ref, watch, watchEffect } from "vue"
import { useAppStore } from "@/store/useAppStore"
import { createCondition, parse, stringify, supportsInOrder } from "@/core/cqp/cqp"
import { type CqpQuery } from "@/core/cqp/cqp.types"
import GlobalFilters from "../GlobalFilters.vue"
import { storeToRefs } from "pinia"
import { splitFirst } from "@/core/util"
import QueryBuilder from "./QueryBuilder.vue"
import SaveSearchButton from "../SaveSearchButton.vue"
import HelpBadge from "@/components/HelpBadge.vue"
import useSearchStore from "../useSearchStore"
import { useReactiveCorpusSelection } from "@/corpora/useReactiveCorpusSelection"
import { useI18n } from "vue-i18n"
import { useMatomo } from "vue3-matomo"

const store = useAppStore()
const { search, cqp } = storeToRefs(store)
const searchStore = useSearchStore()
const corpusSelection = useReactiveCorpusSelection()
const error = ref<string>()
const { t, te } = useI18n()
const matomo = useMatomo()

/** Query structure being edited */
const tokens = ref<CqpQuery>([{ and_block: [[createCondition("")]] }])

/** Model for the free order option */
const freeOrder = ref(!store.in_order)
/** Model for the within option */
const within = ref(store.within)

const isFreeOrderCompatible = computed(() => {
  const withinMultiple = (parseInt(within.value) || 1) > 1
  return !withinMultiple && supportsInOrder(tokens.value)
})

//  React to search params on load
onMounted(() => handleSearchChange(true))

// React to search params being changed
watch([search, cqp], () => handleSearchChange())

function handleSearchChange(force = false) {
  error.value = undefined
  // For extended, `search` is just `"cqp"` and the actual CQP is in `cqp`
  const [type, value] = splitFirst("|", store.search || "")
  if (type != "cqp" || value) return

  // If new query incoming, parse it and search
  if (force || store.cqp != stringify(tokens.value)) {
    try {
      tokens.value = parse<CqpQuery>(store.cqp)
      matomo.value?.trackEvent("Search", "Submit search", "Extended")
      searchStore.commitCqpQuery(tokens.value)
    } catch (e) {
      if (e instanceof SyntaxError)
        error.value = t("search.extended.syntax_error", { message: e.message })
      console.error(e)
    }
  }
}

/** Handle clicking the Search button */
function submit() {
  error.value = undefined
  store.in_order = !freeOrder.value || !isFreeOrderCompatible.value
  store.cqp = stringify(tokens.value)
  store.search = "cqp"
  store.page = 0
  store.within = within.value
  matomo.value?.trackEvent("Search", "Submit search", "Extended")
  searchStore.commitCqpQuery(tokens.value)
}

// Sync from store to local state
watchEffect(() => (freeOrder.value = !store.in_order))
watchEffect(() => (within.value = store.within))
// Sync from local state to store
watchEffect(() => (searchStore.queryExtended = tokens.value))

/** Translate a within key */
function formatWithin(key: string) {
  // Interpret numbered key like `5 sentence`
  let count = parseInt(key)
  if (isNaN(count)) count = 1

  // Remove number from key
  key = key.replace(/\d+\s+/, "")

  // Translate if possible
  if (te(`search.within.key.${key}`)) return t(`search.within.key.${key}`, { count })

  // Fall back to raw key
  return key
}
</script>

<template>
  <form @submit.prevent="submit" class="vstack gap-4">
    <!-- Global filters bar -->
    <GlobalFilters />

    <!-- Side-scrolling query builder -->
    <QueryBuilder v-model="tokens" class="justify-content-center" />

    <!-- Instructions -->
    <div class="text-muted text-center font-body">
      {{ $t("search.extended.instructions") }}
    </div>

    <div class="hstack justify-content-center gap-2">
      <!-- "Free order" option -->
      <div class="form-check mb-0">
        <input
          type="checkbox"
          id="search-extended-free-order"
          v-model="freeOrder"
          class="form-check-input"
        />
        <label for="search-extended-free-order" class="form-check-label">
          {{ $t("search.free_order") }}
          <HelpBadge :text="$t('search.free_order.help')" />
        </label>
      </div>

      <!-- Within option -->
      <div class="hstack gap-1">
        <label for="search-extended-within" class="form-check-label">
          {{ $t("search.within") }}
        </label>
        <select id="search-extended-within" v-model="within" class="form-select">
          <option v-for="key in corpusSelection.getWithinKeys()" :key :value="key">
            {{ formatWithin(key) }}
          </option>
        </select>
      </div>

      <!-- Search/save buttons -->
      <div class="btn-group">
        <input type="submit" :value="$t('search')" class="btn btn-primary" />
        <SaveSearchButton :query="tokens" />
      </div>
    </div>

    <div class="text-danger text-center" v-if="freeOrder && !isFreeOrderCompatible">
      <i18n-t scope="global" keypath="search.extended.free_order_invalid">
        <template #free_order>
          <em>{{ $t("search.free_order") }}</em>
        </template>
      </i18n-t>
    </div>

    <div v-if="error" class="alert alert-danger m-0">
      {{ error }}
    </div>
  </form>
</template>
