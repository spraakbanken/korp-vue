<script setup lang="ts">
import { useAuth } from "@/auth/useAuth"
import { computed, provide, ref } from "vue"
import { useLocale } from "@/i18n/useLocale"
import { useAppStore } from "@/store/useAppStore"
import type { Corpus } from "@/core/config/corpusConfig.types"
import { injectComponent, injectionKeys } from "@/injection"

const props = defineProps<{
  corpus: Corpus
}>()

const { locObj } = useLocale()
const auth = useAuth()
const store = useAppStore()

const CorpusInfo = injectComponent("CorpusInfo")

provide(
  injectionKeys.corpus,
  computed(() => props.corpus),
)

// Track whether initial corpus selection is done
const open = ref(false)

function toggleCorpusSelection(corpus: Corpus, exclusive: boolean) {
  if (corpus.protected && !auth.hasCredential(corpus.id)) return
  // REM: An 'exclusive' click (alt-click or ctrl-click) deselects everything else
  if (exclusive) {
    store.corpus = [corpus.id]
  } else {
    if (store.corpus.indexOf(corpus.id) !== -1) {
      store.corpus = store.corpus.filter((corpusId) => corpusId !== corpus.id)
    } else {
      store.corpus.push(corpus.id)
    }
  }
}
</script>

<template>
  <div class="corpus px-1" :class="{ 'bg-primary-subtle': corpus.selected }">
    <div class="hstack">
      <label
        class="flex-grow-1 cursor-pointer"
        @click.prevent="toggleCorpusSelection(corpus, $event.altKey || $event.ctrlKey)"
        @keydown.space.prevent="toggleCorpusSelection(corpus, false)"
      >
        <fa-icon
          v-if="corpus.protected && !auth.hasCredential(corpus.id)"
          icon="fa-solid fa-lock"
          size="sm"
          class="me-2 text-danger"
        />
        <input
          v-else
          type="checkbox"
          class="form-check-input me-2 pe-none"
          :checked="corpus.selected"
          :aria-label="$t('corpus.selection.select_corpus')"
        />{{ locObj(corpus.title) }}
      </label>

      <fa-icon
        v-if="corpus.protected && auth.hasCredential(corpus.id)"
        icon="fa-solid fa-lock-open"
        class="m-1 text-success"
      />
      <button
        v-if="!open"
        type="button"
        :aria-label="$t('corpus.selection.show_info')"
        class="btn btn-link link-secondary p-0"
        @click="open = true"
      >
        <fa-icon icon="fa-solid fa-circle-info" />
      </button>
      <button v-else type="button" class="btn btn-link p-0" @click="open = false">
        <fa-icon icon="fa-solid fa-xmark" />
      </button>
    </div>

    <div v-if="open" class="p-1 pb-2">
      <CorpusInfo />
    </div>
  </div>
</template>

<style scoped>
details:not(.bg-primary-subtle) > summary:hover,
.corpus:not(.bg-primary-subtle):hover {
  background-color: var(--bs-tertiary-bg);
}
</style>
