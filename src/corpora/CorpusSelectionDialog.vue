<script setup lang="ts">
import { corpusListing } from "@/core/corpora/corpusListing"
import { useAppStore } from "@/store/useAppStore"
import { ref } from "vue"
import { partition } from "lodash-es"
import settings, { getDefaultCorpusSelection } from "@/core/config"
import type { Corpus } from "@/core/config/corpusConfig.types"
import { useAuth } from "@/auth/useAuth"
import ModalDialog, { type ConfirmDialog } from "@/components/ModalDialog.vue"
import { useI18n } from "vue-i18n"
import { getAllCorporaInFolders } from "@/core/corpora/corpora"

const emit = defineEmits<{
  (e: "resolve", ids: string[]): void
}>()

const store = useAppStore()
const auth = useAuth()
const { t } = useI18n()

const message = ref("")
let dialog: ConfirmDialog | undefined

async function onDialogReady(dialogNew: ConfirmDialog) {
  dialog = dialogNew
  const ids = await validateCorpusSelection(store.corpus)
  emit("resolve", ids)
}

/** Interactively check that the corpus selection in the store is valid. */
async function validateCorpusSelection(ids: string[], skipLogin = false): Promise<string[]> {
  const isDenied = (corpus?: Corpus) =>
    corpus?.protected && !auth.hasCredential(corpus.id.toUpperCase())

  ids = ids.flatMap((id) => getAllCorporaInFolders(settings.folders, id))

  // If no id is given, use default
  if (!ids.length) {
    const defaultCorpusSelection = getDefaultCorpusSelection()
    if (defaultCorpusSelection.length) ids = defaultCorpusSelection
    else {
      // If the default setting is not given, fallback to selecting all non-protected corpora. If all are protected, select all.
      const nonhidden = corpusListing.corpora.filter((corpus) => !corpus.hide)
      const allowed = nonhidden.filter((corpus) => !isDenied(corpus))
      ids = (allowed.length ? allowed : nonhidden).map((corpus) => corpus.id)
    }
  }

  const unrecognizedIds = ids.filter(
    (id) => !corpusListing.corpora.find((corpus) => corpus.id == id),
  )
  if (unrecognizedIds.length) {
    await showDialog(t("corpus.selection.validation.missing", { ids: unrecognizedIds.join(", ") }))
    return validateCorpusSelection(ids.filter((id) => !unrecognizedIds.includes(id)))
  }

  const corpora = ids.map((id) => corpusListing.get(id))
  const [deniedCorpora, allowedCorpora] = partition(corpora, isDenied)
  if (deniedCorpora.length) {
    if (auth.isLoggedIn() || skipLogin) {
      if (allowedCorpora.length) {
        // Access denied for some of the corpora, remove those
        await showDialog(
          t("corpus.selection.validation.partial_access", {
            ids: deniedCorpora.map((c) => c.id).join(", "),
          }),
        )
        return validateCorpusSelection(allowedCorpora.map((c) => c.id))
      } else {
        // Access denied for all corpora, switch to default selection
        await showDialog(t("corpus.selection.validation.no_access"))
        return validateCorpusSelection([])
      }
    } else {
      // Access denied for some of the corpora, ask user to log in
      await showDialog(
        t("corpus.selection.validation.partial_access_login", {
          ids: deniedCorpora.map((c) => c.id).join(", "),
        }),
      )
      await auth.attemptLogin()
      // Check again but don't ask for login again if user dismissed it.
      return validateCorpusSelection(ids, true)
    }
  }

  // OK
  return ids
}

async function showDialog(messageNew: string) {
  message.value = messageNew
  return await dialog?.reveal()
}
</script>

<template>
  <ModalDialog :title="$t('corpus.selection')" @setup="onDialogReady">
    {{ message }}
  </ModalDialog>
</template>
