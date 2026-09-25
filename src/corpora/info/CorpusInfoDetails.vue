<script setup lang="ts">
import { inject } from "vue"
import { injectionKeys } from "@/injection"
import { getSizeInfo } from "@/core/corpora/corpora"

const corpus = inject(injectionKeys.corpus)

const sizeInfo = corpus?.value ? getSizeInfo(corpus.value) : []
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
      <template v-for="item in sizeInfo" :key="item.lang">
        <tr>
          <th>
            {{ $t("corpus.info.size") }}
            <template v-if="sizeInfo.length > 1">({{ $t(`lang.${item.lang}`) }})</template>
          </th>
          <td class="ps-2 text-end">{{ $n(item.tokens) }}</td>
        </tr>
        <tr>
          <th>
            {{ $t("corpus.info.sentences") }}
            <template v-if="sizeInfo.length > 1">({{ $t(`lang.${item.lang}`) }})</template>
          </th>
          <td class="ps-2 text-end">{{ $n(item.sentences) }}</td>
        </tr>
      </template>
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
