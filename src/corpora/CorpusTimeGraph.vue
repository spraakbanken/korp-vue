<script lang="ts" setup>
import { combineCorpusTimeData, type GlobalTimeData } from "@/core/backend/timedata"
import {
  BarElement,
  CategoryScale,
  Chart,
  type ChartDataset,
  LinearScale,
  TimeScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js"
import { range } from "lodash-es"
import { computed } from "vue"
import { Bar } from "vue-chartjs"
import { useI18n } from "vue-i18n"
import { useReactiveCorpusSelection } from "./useReactiveCorpusSelection"
import { useTheme } from "@/components/useTheme"

type Data = Record<number, number | undefined>

const props = defineProps<{
  timeData: GlobalTimeData
}>()

const { t, locale } = useI18n()
const corpusSelection = useReactiveCorpusSelection()
const theme = useTheme()

Chart.register(LinearScale, TimeScale, BarElement, CategoryScale, Tooltip)

const years = Object.keys(props.timeData.dated).map((k) => parseInt(k))
const min = Math.min(...years)
const max = Math.max(...years)

// If there is undated data, add another bar slightly above the max of dated data
const undatedFakeYear = max + Math.max(2, Math.ceil((max - min) / 60))

/** Combined time data for the selected corpora */
const selected = computed(() =>
  combineCorpusTimeData(
    corpusSelection.map((c) => c.id),
    props.timeData,
  ),
)

const datasetsDated = computed<ChartDataset<"bar", Data>[]>(() => [
  {
    label: t("corpus.selection.graph.selected"),
    data: selected.value.dated,
    backgroundColor: theme.primary,
  },
  {
    label: t("corpus.selection.graph.available"),
    data: props.timeData.dated,
    backgroundColor: theme.secondaryBg,
  },
])

const datasetsUndated = computed<ChartDataset<"bar", Data>[]>(() => [
  {
    label: t("corpus.selection.graph.selected"),
    data: selected.value.undated ? { [undatedFakeYear]: selected.value.undated } : {},
    backgroundColor: theme.danger,
  },
  {
    label: t("corpus.selection.graph.available"),
    data: { [undatedFakeYear]: props.timeData.undated },
    backgroundColor: theme.secondaryBg,
  },
])

// Labels need to be strings to match with the `{[year]: count}` format of the datasets.
// `max + 1` because `range` excludes end value.
const data = computed<ChartData<"bar", Data>>(() =>
  props.timeData.undated
    ? {
        labels: range(min, undatedFakeYear + 1).map(String),
        datasets: [...datasetsDated.value, ...datasetsUndated.value],
      }
    : {
        labels: range(min, max + 1).map(String),
        datasets: datasetsDated.value,
      },
)

const options = computed(
  () =>
    <ChartOptions<"bar">>{
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          display: false,
          beginAtZero: true,
        },
        x: {
          ticks: {
            autoSkip: false,
          },
          // Calculate what years to label. Subtract `min` because Chart.js wants the indices, not the labels.
          afterBuildTicks: (axis) =>
            (axis.ticks = calculateYearTicks(min, max).map((v) => ({ value: v - min }))),
        },
      },
      datasets: {
        bar: {
          // Show bars behind each other, not next to.
          grouped: false,
          // Eliminate space between bars
          categoryPercentage: 1.0,
          barPercentage: 1.0,
          // Make low-resource years show more
          minBarLength: 2,
        },
      },
      locale: locale.value,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          caretSize: 0,
          yAlign: "bottom",
          callbacks: {
            title: (items) =>
              Number(items[0].label) < undatedFakeYear
                ? `${t("corpus.selection.graph.year", { year: items[0].label })}`
                : t("corpus.selection.graph.undated"),
          },
          // See `defaults` in https://github.com/chartjs/Chart.js/blob/master/src/plugins/plugin.tooltip.js
          animations: {
            opacity: {
              duration: 100,
            },
          },
        },
      },
      interaction: {
        mode: "nearest",
        axis: "x",
        intersect: false,
      },
      animation: {
        duration: 0,
      },
    },
)

/**
 * Find some even points within a range of years.
 *
 * E.g: (1830, 2024) => [1850, 1900, 1950, 2000]
 */
function calculateYearTicks(min: number, max: number) {
  // Find a reasonable step size
  const step = [1000, 500, 100, 50, 10, 5].find((i) => i <= (max - min) / 2) || 1
  const round = (year: number) => Math.ceil(year / step) * step
  // `range` excludes end value, which is fine because we used `ceil`
  // `max + 1` to have last year included in case `step` is 1
  return range(round(min), round(max + 1), step)
}
</script>

<template>
  <div class="position-relative" style="height: 5rem; width: 20rem">
    <!-- @vue-expect-error The Bar component expects only the built-in Point data type. -->
    <Bar :data :options />
  </div>
</template>
