<script setup lang="ts">
import { inject } from "vue"
import { injectionKeys } from "@/injection"

const corpus = inject(injectionKeys.corpus)
</script>

<template>
  <table v-if="corpus" class="table table-sm my-3 w-auto">
    <tbody>
      <tr>
        <th>{{ $t("corpus.info.id") }}</th>
        <td class="ps-2">
          <code>{{ corpus.id }}</code>
        </td>
      </tr>
      <tr v-if="corpus.info.size">
        <th>{{ $t("corpus.info.size") }}</th>
        <td class="ps-2 text-end">{{ $n(corpus.info.size) }}</td>
      </tr>
      <tr v-if="corpus.info.sentences">
        <th>{{ $t("corpus.info.sentences") }}</th>
        <td class="ps-2 text-end">{{ $n(corpus.info.sentences) }}</td>
      </tr>
      <tr v-if="corpus.info.first_date && corpus.info.last_date">
        <th>{{ $t("corpus.info.timespan") }}</th>
        <td class="ps-2 text-end">
          {{ $d(new Date(corpus.info.first_date)) }}–{{ $d(new Date(corpus.info.last_date)) }}
        </td>
      </tr>
      <tr v-if="corpus.info.updated">
        <th>{{ $t("corpus.info.updated") }}</th>
        <td class="ps-2 text-end">{{ $d(new Date(corpus.info.updated)) }}</td>
      </tr>
    </tbody>
  </table>
</template>
