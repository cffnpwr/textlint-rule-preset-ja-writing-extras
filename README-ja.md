# textlint-rule-preset-ja-writing-extras

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)

日本語文章向けの追加[textlint](https://textlint.org/)ルールと、それらを束ねたプリセットのモノレポです。

既存の日本語向けプリセットが扱わない書き方の検査を提供します。
地の文でのダッシュの禁止、一文一行の強制、段落内の任意位置での改行の制限、累加の接続詞の連打の検出が対象です。
プリセットでまとめて有効化するか、単体のルールパッケージを個別に導入できます。

[English README](./README.md)

## パッケージ

| パッケージ | 検出内容 | 自動修正 | npm | JSR |
| --- | --- | --- | --- | --- |
| [preset-ja-writing-extras](./packages/preset-ja-writing-extras) | 下記ルールを束ねたプリセット | 各ルールに準じる | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-preset-ja-writing-extras?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-preset-ja-writing-extras) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-preset-ja-writing-extras)](https://jsr.io/@cffnpwr/textlint-rule-preset-ja-writing-extras) |
| [no-dash](./packages/no-dash) | 地の文・見出し・テーブルセルでのダッシュ（`—` `―` `–`）の使用 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-dash?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-dash) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-dash)](https://jsr.io/@cffnpwr/textlint-rule-no-dash) |
| [sentence-per-line](./packages/sentence-per-line) | 1行に複数の文が含まれている状態 | 対応（`--fix`） | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-sentence-per-line?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-sentence-per-line) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-sentence-per-line)](https://jsr.io/@cffnpwr/textlint-rule-sentence-per-line) |
| [no-arbitrary-line-break](./packages/no-arbitrary-line-break) | 許可された記号の直後以外での段落内の改行 | 対応（`--fix`） | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-arbitrary-line-break?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-arbitrary-line-break) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-arbitrary-line-break)](https://jsr.io/@cffnpwr/textlint-rule-no-arbitrary-line-break) |
| [no-doubled-additive-conjunction](./packages/no-doubled-additive-conjunction) | 同一段落内での累加の接続詞（さらに・また・加えて）の複数回使用 | suggestionのみ（`--fix`では適用されない） | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-doubled-additive-conjunction?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-doubled-additive-conjunction) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-doubled-additive-conjunction)](https://jsr.io/@cffnpwr/textlint-rule-no-doubled-additive-conjunction) |
| [no-successive-sentence-ending](./packages/no-successive-sentence-ending) | 文末の語が同じ文が5文以上続く状態 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-sentence-ending?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-sentence-ending) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-sentence-ending)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-sentence-ending) |
| [no-chained-continuative](./packages/no-chained-continuative) | 1文の中で連用中止によって3つ以上の節が続く状態 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-chained-continuative?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-chained-continuative) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-chained-continuative)](https://jsr.io/@cffnpwr/textlint-rule-no-chained-continuative) |
| [no-successive-no-particle](./packages/no-successive-no-particle) | 助詞「の」が3回以上連続する名詞句 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-no-particle?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-no-particle) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-no-particle)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-no-particle) |
| [no-mixed-sentence-style](./packages/no-mixed-sentence-style) | 同じ種類の要素（本文・箇条書き・見出し）の中での敬体（です・ます）と常体（だ・である）の混在 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-mixed-sentence-style?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-mixed-sentence-style) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-mixed-sentence-style)](https://jsr.io/@cffnpwr/textlint-rule-no-mixed-sentence-style) |
| [nominal-list-item](./packages/nominal-list-item) | 体言止めで書かれていない箇条書きの項目 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-nominal-list-item?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-nominal-list-item) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-nominal-list-item)](https://jsr.io/@cffnpwr/textlint-rule-nominal-list-item) |
| [no-numbered-heading](./packages/no-numbered-heading) | 番号を付けた見出し | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-numbered-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-numbered-heading) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-numbered-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-numbered-heading) |
| [no-single-child-heading](./packages/no-single-child-heading) | 下位の見出しが1つだけの階層 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-single-child-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-single-child-heading) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-single-child-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-single-child-heading) |
| [no-emoji](./packages/no-emoji) | 地の文・見出し・箇条書き・テーブルセルでの絵文字の使用 | 非対応 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-emoji?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-emoji) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-emoji)](https://jsr.io/@cffnpwr/textlint-rule-no-emoji) |
| [shared](./packages/shared) | 各ルールが共有する内部ユーティリティ（単体利用は想定しない） | 対象外 | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-preset-ja-writing-extras-shared?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-preset-ja-writing-extras-shared) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-preset-ja-writing-extras-shared)](https://jsr.io/@cffnpwr/textlint-rule-preset-ja-writing-extras-shared) |

各ルールの検出条件・オプションの詳細は、それぞれのREADMEを参照してください。

## ライセンス

[MIT](./LICENSE)
