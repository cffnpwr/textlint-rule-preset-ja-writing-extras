# @cffnpwr/textlint-rule-no-successive-sentence-ending

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-sentence-ending?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-sentence-ending)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-sentence-ending)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-sentence-ending)

A textlint rule that detects five or more consecutive sentences ending with the same word.

[日本語のREADMEはこちら](./README-ja.md)

Text in which the same sentence ending continues becomes monotonous, and the relationship between
sentences becomes hard to read. This rule extracts the word at the end of each sentence via
morphological analysis and counts consecutive sentences with the same ending.

```markdown
<!-- NG -->
発行にはcertbotを使う。
配置にはscpを使う。
再起動にはsystemctlを使う。
確認にはopensslを使う。
通知にはメールを使う。

<!-- OK -->
発行にはcertbotを使う。
配置にはscpを使う。
再起動はsystemctlで行なう。
確認にはopensslを使う。
通知にはメールを使う。
```

The word at the end of a sentence is determined as follows.

1. Remove the symbols at the end of the sentence (period, closing bracket, question mark, etc.)
2. Collect auxiliary verbs, particles, and suffix or non-independent verbs from the end
3. If the word before them is a verb or an adjective, include it as well (a noun is not included)
4. Use the concatenation of the base forms of the collected words for comparison

For example, 「certbotを使う。」 yields 「使う」, 「Aです。」 yields 「です」, 「設定を読み込みます。」 yields
「読み込む＋ます」, and 「変更する。」 yields 「する」. 「読み込みます」 and 「変換します」 are treated as
different endings because the verbs differ. A sentence ending with a noun is treated as a sentence
without an ending word, and the sequence is broken there.

The targets are sentences in body paragraphs. Sentences in lists, tables, and code blocks are not
counted and do not break the sequence. Sentences are counted in document order across paragraphs,
and a heading breaks the sequence. Inline code, HTML, and images are not included in the text used
for the check, so a sentence ending with inline code is handled in the same way as a sentence ending
with a noun.

When sentences with the same ending continue beyond `max`, the ending word of the `max + 1`th
sentence is reported. One report is made per sequence.

## How to Install

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-successive-sentence-ending
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-successive-sentence-ending
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-successive-sentence-ending
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-successive-sentence-ending
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-successive-sentence-ending
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-successive-sentence-ending
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-successive-sentence-ending
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-successive-sentence-ending
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-successive-sentence-ending
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-successive-sentence-ending
```

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-sentence-ending": true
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
| `max` | `4` | The number of consecutive sentences with the same ending to allow. Specify an integer of 1 or more |
| `skipBlockQuote` | `true` | Excludes content under quotes (BlockQuote) from inspection |

Specifying an unknown option key or an invalid value results in an error.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-sentence-ending": {
      "max": 3
    }
  }
}
```

## License

[MIT](./LICENSE)
