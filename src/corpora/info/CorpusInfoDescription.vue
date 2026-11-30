<script setup lang="ts">
import { inject } from "vue"
import { useLocale } from "@/i18n/useLocale"
import { injectionKeys } from "@/injection"

const { locObj } = useLocale()

const corpus = inject(injectionKeys.corpus)
</script>

<template>
  <div v-if="corpus?.description" v-html="locObj(corpus.description)" class="font-body" />
</template>
