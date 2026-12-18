import { defineAsyncComponent, inject, type Component, type InjectionKey, type Ref } from "vue"
import { mapValues } from "lodash-es"
import type { AuthModule } from "./core/auth"
import type { RowToken } from "./core/kwic/kwic"
import type { CqpStringifier, ListStringifier, Stringifier } from "./attributes/attributes.types"
import type { MaybeConfigurable } from "./core/config/config.types"
import type { Widget } from "./search/extended/widgets/widget"
import type { Formatter } from "./results/formatter"
import type { Reader } from "./results/text/text"
import type { StatisticsPostprocessor } from "./core/statistics/statistics.types"
import type { Config } from "@/core/config"
import type { Corpus } from "./core/config/corpusConfig.types"
import type { ComputedRef } from "vue"

/** Load a component which can be overridden by instance config. */
export const injectComponent = (name: keyof typeof components) =>
  inject(componentInjectionKeys[name], undefined) || defineAsyncComponent(components[name])

const components = {
  BrandPrimary: () => import("@/page/header/BrandPrimary.vue"),
  BrandSecondary: () => import("@/page/header/BrandSecondary.vue"),
  CorpusInfo: () => import("@/corpora/info/CorpusInfo.vue"),
  FooterContent: () => import("@/page/FooterContent.vue"),
  HelpMenu: () => import("@/page/header/HelpMenu.vue"),
  SidebarCorpusInfo: () => import("@/results/sidebar/SidebarCorpusInfo.vue"),
}

// Generate injection keys for components
export const componentInjectionKeys = mapValues(
  components,
  () => Symbol() as InjectionKey<Component>,
)

export const injectionKeys = {
  auth: Symbol() as InjectionKey<AuthModule>,
  corpus: Symbol() as InjectionKey<ComputedRef<Corpus | undefined>>,
  hook: {
    /** Runs awaited in the end of the app initialization procedure */
    afterInit: Symbol() as InjectionKey<(vars: { settings: Config }) => Promise<void>>,
    /** Runs awaited after loading corpus config and merging it to instance config */
    alterConfig: Symbol() as InjectionKey<(vars: { settings: Config }) => Promise<void>>,
    statisticsPostprocess: Symbol() as InjectionKey<StatisticsPostprocessor>,
  },
  search: {
    widgets: Symbol() as InjectionKey<Record<string, MaybeConfigurable<Widget>>>,
  },
  attribute: {
    formatters: Symbol() as InjectionKey<Record<string, MaybeConfigurable<Formatter>>>,
    stringifiers: Symbol() as InjectionKey<Record<string, Stringifier>>,
    listStringifiers: Symbol() as InjectionKey<Record<string, ListStringifier>>,
    cqpStringifiers: Symbol() as InjectionKey<Record<string, CqpStringifier>>,
  },
  readers: Symbol() as InjectionKey<Record<string, MaybeConfigurable<Reader>>>,
  selectedToken: Symbol() as InjectionKey<Ref<RowToken | undefined>>,
  largeNumberFormatter: Symbol() as InjectionKey<(locale: string, n: number) => string>,
}
