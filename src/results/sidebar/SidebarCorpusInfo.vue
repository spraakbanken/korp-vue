<script setup lang="ts">
import { useLocale } from "@/i18n/useLocale"
import { injectionKeys } from "@/injection"
import { inject } from "vue"

const corpus = inject(injectionKeys.corpus)

const { locObj } = useLocale()
</script>

<template>
  <div class="d-flex gap-2 justify-content-between">
    <div>
      <div class="text-muted small text-uppercase">{{ $t("corpus") }}</div>
      <div v-if="corpus">{{ locObj(corpus.title) }}</div>
    </div>

    <slot name="close" />
  </div>
</template>
