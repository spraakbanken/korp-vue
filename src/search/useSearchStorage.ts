import currentMode from "@/core/corpora/mode"
import type { SavedSearch } from "@/core/task/CompareTask"
import { useLocalStorage } from "@vueuse/core"

export function useSearchStorage() {
  const searches = useLocalStorage<SavedSearch[]>(`korp.search_storage.${currentMode}`, [])

  // Migrate old searches with the `cqp` key
  // TODO Added in Dec 2026, remove after 6 months?
  for (const search of searches.value) {
    if ("cqp" in search) {
      search.language = "cqp"
      search.query = search.cqp as string
      // TODO delete search.cqp
    }
  }

  function saveSearch(language: string, query: string, label: string, corpora: string[]) {
    searches.value.unshift({ label, language, query, corpora })
  }

  function removeSearch(search: SavedSearch) {
    const index = searches.value.indexOf(search)
    if (index >= 0) {
      searches.value.splice(index, 1)
    }
  }

  return {
    searches,
    saveSearch,
    removeSearch,
  }
}
