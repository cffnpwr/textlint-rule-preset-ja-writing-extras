# @cffnpwr/textlint-rule-no-numbered-heading

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-numbered-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-numbered-heading)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-numbered-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-numbered-heading)

A textlint rule that detects headings that start with a number.

[日本語のREADMEはこちら](./README-ja.md)

Numbered headings have to be renumbered every time a heading is added, removed, or reordered.
This rule encourages removing the number from the heading, and writing ordered steps as a numbered
list instead.

```markdown
<!-- NG -->
## 1. 概要

### 手順1: 証明書の発行

<!-- OK -->
## 概要

## 3つの方針
```

When the text of a heading starts with one of the following forms, the number part (such as `1. `
or `手順1: `) is reported. At most one error is reported per heading.

| Form | Examples |
| --- | --- |
| Digits and a separator | `1. 概要`, `1) 概要`, `1: 概要`, `1、概要`, `1 概要` |
| Digits joined by periods and a separator | `1.1 概要`, `1.1. 概要`, `1.1.1 概要` |
| Digits in parentheses | `(1) 概要`, `（1）概要` |
| An enclosed number | `① 概要` |
| 「第」, digits, and a counter (章, 節, 項, 部, 編, 条, 款) | `第1章 概要`, `第2節` |
| A word (手順, ステップ, フェーズ, Step, Phase) and digits | `手順1: 証明書の発行`, `ステップ2 登録`, `Step 3: Deploy`, `Phase 1`, `フェーズ1` |

Full-width digits (`１．概要`) are treated the same as half-width digits. Kanji numerals are also
accepted after 「第」 (`第一章`). `Step` and `Phase` are matched case-insensitively.

The following headings are not detected.

- Headings in which the digits are not immediately followed by a separator (a period and
  whitespace, `)`, `:` and whitespace, `、`, or whitespace), such as `3つの方針`, `2024年の変更`,
  `100件を超える場合`, `1.5倍の速度`, and `1:1の対応`
- Headings that start with a version number made of three or more numbers joined by periods, in
  which the separator is not immediately followed by a letter, such as `1.2.0`,
  `1.2.0 (2024-01-01)`, and `1.2.0 - 2024-01-01`. However, `1.1.1 概要`, in which a letter follows
  the separator, and `1.2.3. 概要`, which has a trailing period, are detected
- Headings that consist only of digits, such as `2024`
- Headings in which the number is not at the beginning, such as `v1.2.0`, `HTTP/2の設定`, and `IPv6`
- Headings in which a word follows 「第」 + digits + counter, or a word + digits, with no separator
  in between, such as `第1条件の確認` and `手順1と手順2の違い`
- Headings that start with inline code

Detection is performed on the heading text with markup such as emphasis and links removed, so
`## **1.** 概要` is also detected. Setext headings (headings written with an underline) are also
inspected.

When the number part cannot be located in the original text (when it contains a backslash escape
or a character reference, as in `## 1\. 概要`), the whole heading is reported.

## How to Install

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-numbered-heading
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-numbered-heading
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-numbered-heading
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-numbered-heading
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-numbered-heading
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-numbered-heading
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-numbered-heading
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-numbered-heading
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-numbered-heading
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-numbered-heading
```

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-numbered-heading": true
  }
}
```

## Options

```ts
interface Options {
  allows?: string[];
  skipBlockQuote?: boolean;
}
```

| Option | Default | Description |
| --- | --- | --- |
| `allows` | `[]` | A list of strings or patterns that specify headings not to report. In the [regexp-string-matcher](https://github.com/textlint/regexp-string-matcher) format, regular expressions can also be specified via `"/pattern/"`. A heading is not reported when any of them matches somewhere in its text, with markup removed |
| `skipBlockQuote` | `true` | Excludes content under quotes (BlockQuote) from inspection |

Specifying an unknown option key or an invalid value results in an error.
The `g` and `u` flags are always added to a regular expression in `allows`.
Specifying an empty string or a regular expression that cannot be parsed in `allows` results in an
error when a heading that starts with a number is inspected.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-numbered-heading": {
      "allows": ["Phase 1", "/^\\d{4} /"]
    }
  }
}
```

## License

[MIT](./LICENSE)
