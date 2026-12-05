# @cffnpwr/textlint-rule-no-chained-continuative

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-chained-continuative?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-chained-continuative)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-chained-continuative)](https://jsr.io/@cffnpwr/textlint-rule-no-chained-continuative)

A textlint rule that detects a sentence in which three or more clauses are joined by the
continuative form (連用中止).

[日本語のREADMEはこちら](./README-ja.md)

The continuative form (ending a clause with the 連用形 of a verb, as in 「読み込み、」 or 「変換し、」)
does not show the relationship between clauses (order, cause, parallelism, etc.). In a sentence
where it is repeated, it becomes hard to read which clause relates to which.

```markdown
<!-- NG -->
CLIはファイルを読み込み、形式を変換し、結果を保存する。

<!-- OK -->
CLIはファイルを読み込み、形式を変換する。
変換した結果を保存する。
```

A position is counted when the 連用形 of a verb or an auxiliary verb is immediately followed by the
full-width comma 「、」. 「であり、」 (the 連用形 of the auxiliary verb 「ある」) and 「〜せず、」 (the
連用形 of the auxiliary verb 「ぬ」) are also counted. The following are not counted.

- The 連用形 of an adjective (「正しく、」)
- The te-form (「読み込んで、」)
- A terminal form followed by a comma (「読み込みます、」)

Parts of speech and conjugation forms are determined from the result of morphological analysis
(kuromoji with IPAdic). Inline code, HTML, and images are not included in the text used for the
check.

When the number of counted positions in a sentence exceeds `max`, the word at the `max + 1`th
position is reported. One report is made per sentence. The targets are sentences in paragraphs,
including those in list items.

## How to Install

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-chained-continuative
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-chained-continuative
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-chained-continuative
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-chained-continuative
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-chained-continuative
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-chained-continuative
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-chained-continuative
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-chained-continuative
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-chained-continuative
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-chained-continuative
```

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-chained-continuative": true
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
| `max` | `1` | The number of continuative forms to allow in a sentence. Specify an integer of 0 or more |
| `skipBlockQuote` | `true` | Excludes content under quotes (BlockQuote) from inspection |

Specifying an unknown option key or an invalid value results in an error.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-chained-continuative": {
      "max": 2
    }
  }
}
```

## License

[MIT](./LICENSE)
