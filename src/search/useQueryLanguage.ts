import settings from "@/core/config"
import type { QueryLanguage } from "@/core/config/instanceConfig.types"
import { useI18n } from "vue-i18n"

export function useQueryLanguage() {
  const { t } = useI18n()

  const cqp: QueryLanguage = {
    label: "CQP",
    help: `<p>${t("search.advanced.cqp.summary")}</p>`,
    defaultValue: "[]",
    example: {
      query: `[word = "sina" & pos != "VB"] [word = "b[øö]c?ker"]`,
      description: t("search.advanced.cqp.example.description"),
    },
    links: [
      {
        label: t("search.advanced.cqp.guide"),
        url: "https://www.gu.se/sites/default/files/2021-03/Att%20so%CC%88ka%20i%20Korp%20med%20CQP%20och%20Regexp.pdf",
      },
      {
        label: t("search.advanced.cqp.manual"),
        url: "https://cwb.sourceforge.io/files/CQP_Manual.pdf",
      },
    ],
  }

  const queryLanguages: Record<string, QueryLanguage> = { cqp, ...settings.query_languages }

  return { queryLanguages }
}
