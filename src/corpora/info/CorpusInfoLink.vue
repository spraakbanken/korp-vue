<script setup lang="ts">
import { computed, inject } from "vue"
import { useLocale } from "@/i18n/useLocale"
import settings from "@/core/config"
import { injectionKeys } from "@/injection"

const { locObj } = useLocale()

const corpus = inject(injectionKeys.corpus)

const href = computed(() => {
  let id = corpus?.value?.id
  if (!settings.corpus_info_link || !id) return
  if (settings.parallel) id = id.split("-")[0]
  return locObj(settings.corpus_info_link.url_template).replace("%s", id)
})
</script>

<template>
  <div v-if="settings.corpus_info_link" class="my-3">
    <a :href target="_blank" class="icon-link">
      {{ locObj(settings.corpus_info_link.label) }}
      <fa-icon icon="fa-solid fa-arrow-up-right-from-square" size="xs" />
    </a>
  </div>
</template>
