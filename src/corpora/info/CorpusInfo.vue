<script setup lang="ts">
import CorpusInfoProtected from "./CorpusInfoProtected.vue"
import CorpusInfoLink from "./CorpusInfoLink.vue"
import CorpusInfoDetails from "./CorpusInfoDetails.vue"
import CorpusInfoDescription from "./CorpusInfoDescription.vue"
</script>

<template>
  <div class="card">
    <div class="card-body">
      <CorpusInfoDescription />
      <CorpusInfoProtected />
      <CorpusInfoLink />
      <CorpusInfoDetails />
    </div>
  </div>
</template>
