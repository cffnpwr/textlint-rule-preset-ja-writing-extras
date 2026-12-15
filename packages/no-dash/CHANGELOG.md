# Changelog

## [1.4.0](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.3.0...textlint-rule-no-dash-v1.4.0) (2026-12-05)


### Features

* :sparkles: 日本語の文章を検査する8つのルールを追加する ([#216](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/216)) ([c6f4f66](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/c6f4f663168fc6c9a326a35ffa829a2be611936e))
* :sparkles: 日本語文章向けの4つのtextlintルールとプリセットを実装 ([#3](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/3)) ([b30cd75](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/b30cd7508b6d06be578c1bcef724139fab1b2173))
* :sparkles: 自動修正が可能なルールをtextlint --fixに対応させる ([#64](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/64)) ([3b9c74d](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/3b9c74dcabe452df0969249743187a891c0263df))
* :tada: Initial commit ([ca96a3c](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/ca96a3cfe25f80815ae04f7e0bf752fa604554f5))
* add skipCornerBracket option to no-dash and no-arbitrary-line-break ([#143](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/143)) ([0bacd04](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/0bacd0422947e5177d3b263f948ddc5c380dfd77))


### Bug Fixes

* :bug: @textlint/typesを各ルールのdevDependenciesに追加しJSR公開のドキュメント生成失敗を修正する ([#17](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/17)) ([bb9aa3f](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/bb9aa3f9eeda4ae4c52fe7b26c0dfdf74f5a9444))
* :bug: bun.lockのworkspace版を1.0.4に揃えnpm公開のパッケージ間依存を正しくする ([#25](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/25)) ([b990b29](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/b990b29cd697f412e443fea60f52e14774596eec))
* :bug: presetのデフォルトエクスポートに型注釈を付けdts生成の非可搬参照を解消する ([#23](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/23)) ([3a0af84](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/3a0af8414b9052a36fe60c73694c75fa798ffd90))
* :bug: 各パッケージのバージョンを1.0.1に上げ公開失敗分を再リリースする ([#15](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/15)) ([03ece5a](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/03ece5a86bf2314065e2a098032bcfa743507922))
* **deps:** :package: update dependency @textlint/regexp-string-matcher to v2.0.3 ([#188](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/188)) ([2d7872c](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/2d7872cc844fd3f60f39610d8cd8c7e408fae05b))
* **deps:** :package: update dependency @textlint/regexp-string-matcher to v2.0.4 ([#193](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/193)) ([fce9a17](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/fce9a170ed474f8dff0f6aa1c1f327ed0d2dfe74))
* **deps:** :package: update dependency arktype to v2.2.10 ([#204](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/204)) ([e26d34c](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/e26d34c839f8948680a7f147e3500bdb6d94341d))
* **deps:** :package: update dependency arktype to v2.2.3 ([#19](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/19)) ([b0205ea](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/b0205ea6c5310eff29032d1308ea69de59e3d9a7))
* **deps:** :package: update dependency arktype to v2.2.5 ([#121](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/121)) ([2bf9242](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/2bf9242e9fb481f2a395bf7a1b763bb269e62b52))
* **deps:** :package: update dependency arktype to v2.2.7 ([#123](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/123)) ([95fce1b](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/95fce1bfa7e45baea7cee9ca2d24bdedc14bd9ac))
* **deps:** :package: update dependency arktype to v2.2.8 ([#127](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/127)) ([6bddadf](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/6bddadf1b4a9eb986302b8d5a7a5aa89cbc77de4))
* **deps:** :package: update dependency arktype to v2.2.9 ([#142](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/142)) ([d6d7914](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/d6d79147a35610879f514fc9d76ba24c7a296690))
* **deps:** :package: update dependency ts-pattern to v5.9.2 ([#133](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/133)) ([802d983](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/802d9835698494c75123b949b24051a0dea9dab2))
* fix eslint warnings ([#30](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/30)) ([4d69cda](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/4d69cdacbb6af4174f34982f2b5d54e3072ffac8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.5.0

## [1.3.0](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.2.0...textlint-rule-no-dash-v1.3.0) (2026-12-05)


### Features

* :sparkles: 日本語の文章を検査する8つのルールを追加する ([#216](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/216)) ([c6f4f66](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/c6f4f663168fc6c9a326a35ffa829a2be611936e))


### Bug Fixes

* **deps:** :package: update dependency @textlint/regexp-string-matcher to v2.0.3 ([#188](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/188)) ([2d7872c](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/2d7872cc844fd3f60f39610d8cd8c7e408fae05b))
* **deps:** :package: update dependency @textlint/regexp-string-matcher to v2.0.4 ([#193](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/193)) ([fce9a17](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/fce9a170ed474f8dff0f6aa1c1f327ed0d2dfe74))
* **deps:** :package: update dependency arktype to v2.2.10 ([#204](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/204)) ([e26d34c](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/e26d34c839f8948680a7f147e3500bdb6d94341d))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.4.0

## [1.2.0](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.1.1...textlint-rule-no-dash-v1.2.0) (2026-10-24)


### Features

* add skipCornerBracket option to no-dash and no-arbitrary-line-break ([#143](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/143)) ([0bacd04](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/0bacd0422947e5177d3b263f948ddc5c380dfd77))


### Bug Fixes

* **deps:** :package: update dependency arktype to v2.2.9 ([#142](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/142)) ([d6d7914](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/d6d79147a35610879f514fc9d76ba24c7a296690))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.3.0

## [1.1.1](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.1.0...textlint-rule-no-dash-v1.1.1) (2026-10-24)


### Bug Fixes

* **deps:** :package: update dependency arktype to v2.2.5 ([#121](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/121)) ([2bf9242](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/2bf9242e9fb481f2a395bf7a1b763bb269e62b52))
* **deps:** :package: update dependency arktype to v2.2.7 ([#123](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/123)) ([95fce1b](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/95fce1bfa7e45baea7cee9ca2d24bdedc14bd9ac))
* **deps:** :package: update dependency arktype to v2.2.8 ([#127](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/127)) ([6bddadf](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/6bddadf1b4a9eb986302b8d5a7a5aa89cbc77de4))
* **deps:** :package: update dependency ts-pattern to v5.9.2 ([#133](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/133)) ([802d983](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/802d9835698494c75123b949b24051a0dea9dab2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.2.0

## [1.1.0](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.0.5...textlint-rule-no-dash-v1.1.0) (2026-08-02)


### Features

* :sparkles: 自動修正が可能なルールをtextlint --fixに対応させる ([#64](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/64)) ([3b9c74d](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/3b9c74dcabe452df0969249743187a891c0263df))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.1.0

## [1.0.5](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.0.4...textlint-rule-no-dash-v1.0.5) (2026-07-12)


### Bug Fixes

* fix eslint warnings ([#30](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/30)) ([4d69cda](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/4d69cdacbb6af4174f34982f2b5d54e3072ffac8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.0.5

## [1.0.4](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.0.3...textlint-rule-no-dash-v1.0.4) (2026-07-12)


### Bug Fixes

* :bug: bun.lockのworkspace版を1.0.4に揃えnpm公開のパッケージ間依存を正しくする ([#25](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/25)) ([b990b29](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/b990b29cd697f412e443fea60f52e14774596eec))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.0.4

## [1.0.3](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.0.2...textlint-rule-no-dash-v1.0.3) (2026-07-12)


### Bug Fixes

* :bug: presetのデフォルトエクスポートに型注釈を付けdts生成の非可搬参照を解消する ([#23](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/23)) ([3a0af84](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/3a0af8414b9052a36fe60c73694c75fa798ffd90))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.0.3

## [1.0.2](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.0.1...textlint-rule-no-dash-v1.0.2) (2026-07-12)


### Bug Fixes

* :bug: @textlint/typesを各ルールのdevDependenciesに追加しJSR公開のドキュメント生成失敗を修正する ([#17](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/17)) ([bb9aa3f](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/bb9aa3f9eeda4ae4c52fe7b26c0dfdf74f5a9444))
* **deps:** :package: update dependency arktype to v2.2.3 ([#19](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/19)) ([b0205ea](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/b0205ea6c5310eff29032d1308ea69de59e3d9a7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.0.2

## [1.0.1](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/compare/textlint-rule-no-dash-v1.0.0...textlint-rule-no-dash-v1.0.1) (2026-07-12)


### Bug Fixes

* :bug: 各パッケージのバージョンを1.0.1に上げ公開失敗分を再リリースする ([#15](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/15)) ([03ece5a](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/03ece5a86bf2314065e2a098032bcfa743507922))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.0.1

## 1.0.0 (2026-07-12)


### Features

* :sparkles: 日本語文章向けの4つのtextlintルールとプリセットを実装 ([#3](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/issues/3)) ([b30cd75](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/b30cd7508b6d06be578c1bcef724139fab1b2173))
* :tada: Initial commit ([ca96a3c](https://github.com/cffnpwr/textlint-rule-preset-ja-writing-extras/commit/ca96a3cfe25f80815ae04f7e0bf752fa604554f5))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @cffnpwr/textlint-rule-preset-ja-writing-extras-shared bumped to 1.0.0
