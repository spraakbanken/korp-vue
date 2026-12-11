<script setup lang="ts">
import { computed, ref, watchEffect } from "vue"
import { useAppStore } from "@/store/useAppStore"
import { splitFirst, unregescape } from "@/core/util"
import { storeToRefs } from "pinia"
import { watchImmediate } from "@vueuse/core"
import { supportsInOrder } from "@/core/cqp/cqp"
import { buildSimpleLemgramCqp, buildSimpleWordCqp } from "@/core/search/simple"
import LemgramAutocomplete, { type LemgramAutocompleteModel } from "./LemgramAutocomplete.vue"
import HelpBadge from "@/components/HelpBadge.vue"
import GlobalFilters from "./GlobalFilters.vue"
import SaveSearchButton from "./SaveSearchButton.vue"
import { Lemgram } from "@/core/lemgram"
import { useI18n } from "vue-i18n"
import { useReactiveCorpusSelection } from "@/corpora/useReactiveCorpusSelection"
import useSearchStore from "./useSearchStore"
import { useMatomo } from "vue3-matomo"
import settings from "@/core/config"

const store = useAppStore()
const { search, prefix, suffix, in_order, isCaseInsensitive } = storeToRefs(store)
const searchStore = useSearchStore()
const { t } = useI18n()
const matomo = useMatomo()

const corpusSelection = useReactiveCorpusSelection()
const prefixLocal = ref(prefix.value)
const midfixLocal = ref(false)
const suffixLocal = ref(suffix.value)
const freeOrder = ref(!in_order.value)
const ignoreCase = ref(isCaseInsensitive.value)
const lemgram = ref<LemgramAutocompleteModel>({ type: "word", value: "" })

/** Trimmed autocomplete input */
const input = computed<LemgramAutocompleteModel>(() => ({
  type: lemgram.value.type,
  value: lemgram.value.value.trim(),
}))

/** Formatted input */
const inputFormatted = computed(
  () => Lemgram.parse(input.value.value)?.toString(t) || input.value.value,
)

/** Reactive query model built from input */
const query = computed(() => {
  const { type, value } = input.value
  return type == "lemgram"
    ? buildSimpleLemgramCqp(value, prefixLocal.value, suffixLocal.value)
    : buildSimpleWordCqp(value, prefixLocal.value, suffixLocal.value, ignoreCase.value)
})

watchEffect(() => (searchStore.querySimple = query.value))

// Sync continually from store to form.
watchEffect(() => (prefixLocal.value = prefix.value))
watchEffect(() => (suffixLocal.value = suffix.value))
watchEffect(() => (midfixLocal.value = prefixLocal.value && suffixLocal.value))
watchEffect(() => (freeOrder.value = !in_order.value))
watchEffect(() => (ignoreCase.value = isCaseInsensitive.value))
watchImmediate(search, () => {
  // For simple, `search` has the format `{word,lemgram}|<value>`
  const [type, value] = splitFirst("|", store.search || "")
  if (type != "word" && type != "lemgram") return

  // Support URLs from v9 where the value was escaped
  lemgram.value = { type, value: unregescape(value) }

  // Trigger search
  searchStore.commitCqpQuery(query.value)
})

function onMidfixChange() {
  prefixLocal.value = midfixLocal.value
  suffixLocal.value = midfixLocal.value
}

function submit() {
  const { type, value } = input.value
  // Refuse empty search
  if (!value) return

  // Sync from form to store when submitting.
  store.prefix = prefixLocal.value
  store.suffix = suffixLocal.value
  store.in_order = !freeOrder.value || !supportsInOrder(query.value)
  store.isCaseInsensitive = ignoreCase.value

  store.search = `${type}|${value}`
  store.page = 0
  matomo.value?.trackEvent("Search", "Submit search", "Simple")
  searchStore.commitCqpQuery(query.value)
}
</script>

<template>
  <form @submit.prevent="submit" class="vstack gap-3">
    <!-- Global filters bar -->
    <GlobalFilters />

    <div class="d-flex gap-2 justify-content-center">
      <!-- Word/lemgram input -->
      <template v-if="settings.autocomplete">
        <label>
          <span class="visually-hidden">{{ $t("search.simple.word_or_lemgram") }}</span>
          <LemgramAutocomplete
            v-if="settings.autocomplete"
            count
            :morphologies="corpusSelection.getMorphologies()"
            :size="30"
            v-model="lemgram"
          />
        </label>
      </template>
      <template v-else>
        <label class="visually-hidden">{{ $t("search.word") }}</label>
        <input
          type="text"
          v-model="lemgram.value"
          :size="30"
          class="form-control"
          :dir="settings.dir"
        />
      </template>

      <!-- Search/save buttons -->
      <div class="btn-group">
        <input type="submit" :value="$t('search')" class="btn btn-primary" />
        <SaveSearchButton :query :suggested-label="inputFormatted" />
      </div>
    </div>

    <div>
      <!-- Options 1 -->
      <div class="d-flex justify-content-center gap-4">
        <div class="form-check">
          <input
            id="search-simple-prefix"
            class="form-check-input"
            type="checkbox"
            v-model="prefixLocal"
          />
          <label class="form-check-label" for="search-simple-prefix">
            {{ $t("search.simple.prefix") }}
            <HelpBadge :text="$t('search.simple.prefix.help')" />
          </label>
        </div>

        <div class="form-check">
          <input
            id="search-simple-midfix"
            class="form-check-input"
            type="checkbox"
            v-model="midfixLocal"
            @change="onMidfixChange()"
          />
          <label class="form-check-label" for="search-simple-midfix">
            {{ $t("search.simple.midfix") }}
            <HelpBadge :text="$t('search.simple.midfix.help')" />
          </label>
        </div>

        <div class="form-check">
          <input
            id="search-simple-suffix"
            class="form-check-input"
            type="checkbox"
            v-model="suffixLocal"
          />
          <label class="form-check-label" for="search-simple-suffix">
            {{ $t("search.simple.suffix") }}
            <HelpBadge :text="$t('search.simple.suffix.help')" />
          </label>
        </div>
      </div>

      <!-- Options 2 -->
      <div class="d-flex justify-content-center gap-4 mt-2">
        <div class="form-check">
          <input
            id="search-simple-free-order"
            class="form-check-input"
            type="checkbox"
            v-model="freeOrder"
            :disabled="!supportsInOrder(query)"
          />
          <label class="form-check-label" for="search-simple-free-order">
            {{ $t("search.free_order") }}
            <HelpBadge :text="$t('search.free_order.help')" />
          </label>
        </div>

        <div class="form-check">
          <input
            id="search-simple-ignore-case"
            class="form-check-input"
            type="checkbox"
            v-model="ignoreCase"
          />
          <label class="form-check-label" for="search-simple-ignore-case">
            {{ $t("search.ignore_case") }}
          </label>
        </div>
      </div>
    </div>
  </form>
</template>
