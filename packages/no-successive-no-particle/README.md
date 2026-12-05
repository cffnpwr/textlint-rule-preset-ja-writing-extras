# @cffnpwr/textlint-rule-no-successive-no-particle

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-no-particle?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-no-particle)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-no-particle)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-no-particle)

A textlint rule that detects noun phrases in which the particle 「の」 appears three or more times in
a row.

[日本語のREADMEはこちら](./README-ja.md)

A noun phrase that chains 「の」, as in 「AのBのCのD」, makes it hard to read which word modifies
which. This rule encourages keeping the chain to two and either rephrasing the words or splitting
the sentence.

```markdown
<!-- NG -->
リポジトリの設定の変更の履歴を確認する。

<!-- OK -->
リポジトリの設定の変更を確認する。
リポジトリの設定について、変更履歴を確認する。
設定の値を読むのは起動時の処理の役割である。
```

The chain is counted on the result of morphological analysis
([kuromojin](https://github.com/azu/kuromojin)). The counted 「の」 is a particle (助詞) whose
subcategory is either 連体化 (「設定の値」) or 格助詞 (「私の書いた本」). The nominalizing 「の」
(「読むのは」; a 名詞・非自立 in IPAdic), the sentence-final particle 「の」, and the 「の」 contained in
「ので」, 「のに」, and 「のみ」 are not counted.

Two 「の」 are counted as one chain when only the following tokens appear between them.

- Nouns (including numerals, suffixes, and dependent nouns)
- Prefixes (such as 「新」 in 「新機能」)
- Brackets, whitespace, and line breaks
- 「つ」 following a numeral (「3つ」; IPAdic classifies it as an auxiliary verb)
- Symbols that contain a letter, such as kanji missing from the dictionary (「𠮟」; IPAdic classifies
  them as 記号・一般)

Any other token (another particle, a verb, an adjective, a comma, a full stop, and so on) restarts
the count.

When a chain exceeds `max`, the `max + 1`-th 「の」 is reported. One chain produces one report.

Paragraphs, headings, and table cells are inspected. List items are inspected as paragraphs.
Detection is performed on the body text with markup such as emphasis and links removed. Inline code,
HTML, and images are replaced with dummy characters of the same length, so the 「の」 inside them is
not counted and each of them is treated as a single noun (for example, `` `config`の値の型の名前 `` is
detected). Code blocks are not inspected.

The existing
[textlint-rule-no-doubled-joshi](https://github.com/textlint-ja/textlint-rule-no-doubled-joshi)
allows the repetition of the 連体化 「の」 by default, so it does not detect chains of 「の」. This rule
complements it.

## How to Install

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-successive-no-particle
```

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-no-particle": true
  }
}
```

## Options

```ts
interface Options {
  max?: number;
  skipBlockQuote?: boolean;
}
```

| Option | Default | Description |
| --- | --- | --- |
| `max` | `2` | The number of consecutive 「の」 to allow. Specify an integer of 1 or greater |
| `skipBlockQuote` | `true` | Excludes content under quotes (BlockQuote) from inspection |

Specifying an unknown option key or an invalid value results in an error.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-no-particle": {
      "max": 3
    }
  }
}
```

## License

[MIT](./LICENSE)
