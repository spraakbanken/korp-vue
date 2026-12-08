# Changelog

All notable changes to this project shall be documented in this file.

Versioning follows a `MAJOR`.`MINOR`.`PATCH` pattern, where:

- `MAJOR` denotes changes that are expected to **significantly affect** or the user experience or the development workflow
- `MINOR` denotes changes that **may affect** the user experience or the development workflow
- `PATCH` denotes changes that are **insignificant** to the user experience or the develpment workflow

## Unreleased

### Added

- List the relations for which Word Picture is available [#89](https://github.com/spraakbanken/korp-vue/issues/89)
- Configurable corpus details content [#128](https://github.com/spraakbanken/korp-vue/issues/128)
- Configurable corpus info component in KWIC sidebar [#130](https://github.com/spraakbanken/korp-vue/issues/130)
- Improved accessibility

### Fixed

- Clean link to default mode (not `?mode=default`)
- Extended search for wildcard token is not triggered from deep link [#125](https://github.com/spraakbanken/korp-vue/issues/125)
- Use natural sorting for filter values etc [#126](https://github.com/spraakbanken/korp-vue/issues/126)
- Simple search lemgram autocomplete ignores corpus selection change [#129](https://github.com/spraakbanken/korp-vue/issues/129)
- Trend graph tooltip not showing [#131](https://github.com/spraakbanken/korp-vue/issues/131)
- The "Select all" button in the corpus selector selects hidden (parallel) corpora [#132](https://github.com/spraakbanken/korp-vue/issues/132)
- Corpus folder ID is not resolved [#134](https://github.com/spraakbanken/korp-vue/issues/134)
- Trend graph zoom endpoints offset by local timezone

## 10.1.0 (2026-11-10)

### Added

- Let instance plugin modify corpus config [#119](https://github.com/spraakbanken/korp-vue/issues/119)
- Case-insensitive statistics for more attributes [#104](https://github.com/spraakbanken/korp-vue/issues/104)
- Load more comparison results [#34](https://github.com/spraakbanken/korp-vue/issues/34)
- Export comparison result [#105](https://github.com/spraakbanken/korp-vue/issues/105)
- Show corpus ids in search history items
- Highlight match in dependency tree visualization
- Configurable formatting of large numbers

### Changed

- Use Korp backend API v9 [#115](https://github.com/spraakbanken/korp-vue/issues/115)
- Implement progress bar for example KWIC [#40](https://github.com/spraakbanken/korp-vue/issues/40)
- Using Noto Sans for data and Noto Serif for body text
- Removed username from logout button to avoid linebreak
- The Mode selector has moved down next to the corpus selector
- In the corpus selector, the corpus details box is now shown inline
- The sidebar attribute details button does no longer open on hover, only on click
- Default base url now includes trailing slash: `/korp/`
- CQP stringifiers removed (Språkbanken's need for them was eliminated by backend changes)

### Fixed

- Dependency tree sometimes not drawn [#56](https://github.com/spraakbanken/korp-vue/issues/56), [#117](https://github.com/spraakbanken/korp-vue/issues/117)
- React to URL param changes [#20](https://github.com/spraakbanken/korp-vue/issues/20)
- News item sorting
- Attribute order in KWIC sidebar
- Statistics columns resizable
- Instance config reference
- Use wildcard regex for suffixed values in Statistics subsearch
- Parse only numeric value suffixes
- RTL in KWIC
- Handle lemgram search URL from v9

## 10.0.0 (2026-09-29)

First release of the Vue.js rewrite 🎉

The codebase has moved from the `korp-frontend` repository to `korp-vue`.
The purpose is still being the official "Korp frontend",
so you can still call it that in speech and writing.

Comparing to the previous repo,
the core code is practically identical,
but the UI layer has been completely rewritten.

To set up your own instance, get started with [INSTANCE.md](docs/INSTANCE.md).

### Configuration changes

While the settings in app config and corpus config have been mostly left unchanged,
the file structure of instance code has been completely reworked.

Here is an overview of the differences:

| Customization                | In korp-frontend (v9)             | In korp-vue (v10)                            |
| ---------------------------- | --------------------------------- | -------------------------------------------- |
| App settings                 | `<conf>/config.yml`               | `@instance/settings`                         |
| Translations                 | `<conf>/translations/*.json`      | `@instance/locale/<lang>.yaml`               |
| Mode-specific functionality  | `<conf>/modes/<mode>_mode.js`     | Use `options.mode` in `@instance/plugin`     |
| Branding                     | `settings.logo`                   | `componentInjectionKeys.*`                   |
| Auth module                  | `settings.auth_module`            | `injectionKeys.auth`                         |
| Custom auth module           | `<conf>/custom/<name>.js`         | `injectionKeys.auth`                         |
| Attribute formatters         | `<conf>/custom/sidebar.js`        | `injectionKeys.attribute.formatters`         |
| Attribute stringifiers       | `<conf>/custom/stringify.js`      | `injectionKeys.attribute.(list)Stringifiers` |
| Attribute stats stringifiers | `<conf>/custom/statistics.js`     | `injectionKeys.attribute.(list)Stringifiers` |
| Attribute CQP stringifiers   | `<conf>/custom/statistics.js`     | `injectionKeys.attribute.cqpStringifiers`    |
| Attribute search widgets     | `<conf>/custom/extended.js`       | `injectionKeys.search.widgets`               |
| Statistics postprocessor     | `settings.statistics_postprocess` | `injectionKeys.statisticsPostprocess`        |
| Custom AngularJS components  | `<conf>/custom/components.js`     | In Vue, just import the component            |

### Some specific settings

The init-related config settings `config_dependent_on_authentication` and `initialization_checks` have been removed.
The init flow now always awaits auth init.
To require login, show a modal in the auth status component.

The `navigation` config setting was added.
It can be used to provide related links in the app header.

## Older versions

See [korp-frontend/CHANGELOG.md](https://github.com/spraakbanken/korp-frontend/blob/master/CHANGELOG.md).
