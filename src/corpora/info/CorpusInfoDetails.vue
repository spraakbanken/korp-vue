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
      <tr v-if="corpus.info.Size">
        <th>{{ $t("corpus.info.size") }}</th>
        <td class="ps-2 text-end">{{ $n(parseInt(corpus.info.Size)) }}</td>
      </tr>
      <tr v-if="corpus.info.Sentences">
        <th>{{ $t("corpus.info.sentences") }}</th>
        <td class="ps-2 text-end">{{ $n(parseInt(corpus.info.Sentences)) }}</td>
      </tr>
      <tr v-if="corpus.info.FirstDate && corpus.info.LastDate">
        <th>{{ $t("corpus.info.timespan") }}</th>
        <td class="ps-2 text-end">
          {{ $d(new Date(corpus.info.FirstDate)) }}–{{ $d(new Date(corpus.info.LastDate)) }}
        </td>
      </tr>
      <tr v-if="corpus.info.Updated">
        <th>{{ $t("corpus.info.updated") }}</th>
        <td class="ps-2 text-end">{{ $d(new Date(corpus.info.Updated)) }}</td>
      </tr>
    </tbody>
  </table>
</template>
