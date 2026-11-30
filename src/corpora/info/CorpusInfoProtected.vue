<script setup lang="ts">
import { inject } from "vue"
import { useAuth } from "@/auth/useAuth"
import { injectionKeys } from "@/injection"

const auth = useAuth()

const corpus = inject(injectionKeys.corpus)
</script>

<template>
  <div v-if="corpus?.protected" class="my-3">
    <template v-if="!auth.hasCredential(corpus.id)">
      <fa-icon icon="fa-solid fa-lock" class="text-danger" />
      {{ $t("corpus.protected") }}
    </template>
    <template v-else>
      <fa-icon icon="fa-solid fa-lock-open" class="text-success" />
      {{ $t("corpus.protected_access") }}
    </template>
  </div>
</template>
