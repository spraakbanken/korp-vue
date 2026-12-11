<script setup lang="ts">
import { splitFirst } from "@/core/util"
import { useAppStore } from "@/store/useAppStore"
import { watchImmediate } from "@vueuse/core"
import { storeToRefs } from "pinia"
import { computed, ref, watch, watchEffect } from "vue"
import SaveSearchButton from "./SaveSearchButton.vue"
import HelpBadge from "@/components/HelpBadge.vue"
import useSearchStore from "./useSearchStore"
import { useMatomo } from "vue3-matomo"
import { useQueryLanguage } from "./useQueryLanguage.ts"
import { useLocale } from "@/i18n/useLocale.ts"

const store = useAppStore()
const searchStore = useSearchStore()
const { queryLanguages } = useQueryLanguage()
const matomo = useMatomo()
const { locObj } = useLocale()

const { in_order, search } = storeToRefs(store)
const languageId = ref("cqp")
const query = ref("[]")
const freeOrder = ref(!in_order.value)

const language = computed(() => queryLanguages[languageId.value])

watchImmediate(search, () => {
  // For advanced, `search` is `"<lang>|<query>"`
  const [type, value] = splitFirst("|", store.search || "")
  if (["word", "lemgram"].includes(type) || !value) return

  // Replace input
  languageId.value = type
  query.value = value

  // Trigger search
  searchStore.commitQuery(languageId.value, query.value)
})

watchEffect(() => (freeOrder.value = !in_order.value))

watch(languageId, (idNew, idOld) => {
  matomo.value?.trackEvent("Search", "Change query language", idNew)
  // Reset to new language's default query if the old language was using its default query
  const defaultValueOld = queryLanguages[idOld]?.defaultValue || ""
  const defaultValueNew = queryLanguages[idNew]?.defaultValue || ""
  if (query.value == defaultValueOld) query.value = defaultValueNew
})

function submit() {
  store.in_order = !freeOrder.value
  store.search = `${languageId.value}|${query.value}`
  store.page = 0
  matomo.value?.trackEvent("Search", "Submit search", `Advanced: ${languageId.value}`)
  searchStore.commitQuery(languageId.value, query.value)
}
</script>

<template>
  <form @submit.prevent="submit" class="w-max-md vstack gap-3">
    <div>
      <div class="hstack align-items-baseline flex-wrap gap-1 column-gap-2">
        <label for="advanced-search-textarea" class="form-label">
          {{ $t("search.advanced.query") }}
        </label>

        <label v-if="Object.keys(queryLanguages).length > 1" class="ms-auto">
          {{ $t("search.advanced.language") }}:
          <select class="d-inline form-select w-auto" v-model="languageId">
            <option v-for="(language, key) in queryLanguages" :key :value="key">
              {{ locObj(language.label) }}
            </option>
          </select>
        </label>
      </div>

      <textarea
        id="advanced-search-textarea"
        cols="80"
        class="form-control font-monospace"
        spellcheck="false"
        v-model="query"
      />

      <div
        v-if="language.help || language.example || language.links?.length"
        class="my-2 alert alert-info"
        role="note"
      >
        <details class="text-muted font-body">
          <summary>
            <h5 class="d-inline fs-6">{{ $t("search.advanced.help.heading") }}</h5>
          </summary>

          <div v-if="language.help" class="my-2" v-html="locObj(language.help)" />

          <div v-if="language.example" class="my-2">
            <div>
              <h6>{{ $t("search.advanced.help.example") }}</h6>
              <code style="white-space: pre-wrap">{{ language.example.query }}</code>
            </div>
            <div class="fst-italic">
              {{ locObj(language.example.description) }}
            </div>
          </div>

          <div v-if="language.links?.length" class="my-2">
            <h6>{{ $t("search.advanced.help.read_more") }}</h6>
            <ul class="mb-0">
              <li v-for="(link, i) in language.links" :key="i">
                <a :href="locObj(link.url)" target="_blank" class="icon-link">
                  <fa-icon icon="fa-regular fa-file-pdf" />
                  {{ locObj(link.label) }}
                </a>
              </li>
            </ul>
          </div>
        </details>
      </div>
    </div>

    <div v-if="languageId == 'cqp'" class="vstack flex-lg-row gap-4">
      <div class="flex-grow-1">
        <div class="form-label">
          {{ $t("search.advanced.current_query", [$t("search.simple")]) }}
        </div>
        <div>
          <code>{{ searchStore.cqpSimple }}</code>
        </div>
      </div>

      <div class="flex-grow-1">
        <div class="form-label">
          {{ $t("search.advanced.current_query", [$t("search.extended")]) }}
        </div>
        <div>
          <code>{{ searchStore.cqpExtended }}</code>
        </div>
      </div>
    </div>

    <div class="hstack justify-content-center gap-2">
      <!-- "Free order" option -->
      <div v-if="languageId == 'cqp'" class="form-check">
        <input
          type="checkbox"
          id="search-advanced-free-order"
          v-model="freeOrder"
          class="form-check-input"
        />
        <label for="search-advanced-free-order" class="form-check-label">
          {{ $t("search.free_order") }}
          <HelpBadge
            :text="$t('search.advanced.free_order.help', { free_order: $t('search.free_order') })"
          />
        </label>
      </div>

      <div class="btn-group">
        <input type="submit" :value="$t('search')" class="btn btn-primary" />
        <SaveSearchButton :query="{ language: languageId, query }" />
      </div>
    </div>
  </form>
</template>
