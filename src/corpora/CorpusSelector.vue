<script setup lang="ts">
import { computedAsync, watchImmediate } from "@vueuse/core"
import settings from "@/core/config"
import { corpusListing } from "@/core/corpora/corpusListing"
import { useReactiveCorpusSelection } from "./useReactiveCorpusSelection"
import { useAppStore } from "@/store/useAppStore"
import CorpusSelectionDialog from "./CorpusSelectionDialog.vue"
import ModalDialog from "@/components/ModalDialog.vue"
import { reactive, defineAsyncComponent } from "vue"
import { useAuth } from "@/auth/useAuth"
import { getTimeData } from "@/core/backend/timedata"
import { initCorpusStructure } from "@/core/corpora/corpora"
import CorpusSelectorTree from "./CorpusSelectorTree.vue"
import SelectionSummary from "./SelectionSummary.vue"
import ModeSelector from "@/page/header/ModeSelector.vue"

const root = reactive(initCorpusStructure(corpusListing.corpora.filter((corpus) => !corpus.hide)))

const corpusSelection = useReactiveCorpusSelection()
const store = useAppStore()
const auth = useAuth()

const CorpusTimeGraph = defineAsyncComponent(() => import("./CorpusTimeGraph.vue"))

const timeData = computedAsync(() => getTimeData())

/** Runs after corpus selection has been checked for access etc. */
function resolveValidation(ids: string[]) {
  store.corpus = ids

  // Keep global corpusSelection in sync with selected ids.
  watchImmediate(
    () => store.corpus,
    () => corpusSelection.pickFrom(corpusListing, store.corpus),
  )

  // Await time distribution data (already started in the App component)
  // and then make sure time interval attributes are added
  getTimeData().then(() => corpusSelection.updateAttributes())
}

function selectAll() {
  store.corpus = corpusListing.corpora
    .filter((corpus) => {
      return !corpus.protected || auth.hasCredential(corpus.id)
    })
    .map((corpus) => corpus.id)
}

function selectNone() {
  store.corpus = []
}
</script>

<template>
  <div class="d-flex justify-content-center">
    <CorpusSelectionDialog @resolve="resolveValidation" />

    <div class="card flex-row">
      <!-- Mode selector -->
      <template v-if="settings.modes?.length > 1">
        <div class="vstack py-2 px-3">
          <div class="text-center fw-bold small text-muted">{{ $t("nav.mode") }}</div>
          <div class="flex-grow-1 hstack">
            <ModeSelector />
          </div>
        </div>

        <div class="vr" />
      </template>

      <!-- Corpus selector -->
      <div class="vstack py-2 px-3 position-relative">
        <div class="text-center fw-bold small text-muted">{{ $t("corpus.selection") }}</div>
        <div class="flex-grow-1 hstack gap-3">
          <SelectionSummary :total-corpora="root.numberOfChildren" :total-tokens="root.tokens" />

          <button
            class="btn btn-primary stretched-link"
            data-bs-toggle="modal"
            data-bs-target="#corpus-selector"
          >
            {{ $t("corpus.selection.label") }}
          </button>
        </div>
      </div>
    </div>

    <ModalDialog id="corpus-selector" :title="$t('corpora')">
      <div class="mb-3 hstack gap-2 justify-content-between">
        <SelectionSummary :total-corpora="root.numberOfChildren" :total-tokens="root.tokens" />

        <CorpusTimeGraph v-if="timeData && Object.keys(timeData.dated).length" :timeData />

        <div class="btn-group-vertical">
          <button type="button" class="btn btn-sm btn-secondary text-start" @click="selectAll()">
            <fa-icon icon="fa-solid fa-check-double" />
            {{ $t("corpus.selection.select_all") }}
          </button>
          <button type="button" class="btn btn-sm btn-secondary text-start" @click="selectNone()">
            <fa-icon icon="fa-solid fa-border-none" />
            {{ $t("corpus.selection.select_none") }}
          </button>
        </div>
      </div>

      <CorpusSelectorTree :node="root" />
    </ModalDialog>
  </div>
</template>
