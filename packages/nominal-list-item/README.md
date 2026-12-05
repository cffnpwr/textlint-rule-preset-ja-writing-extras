# @cffnpwr/textlint-rule-nominal-list-item

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-nominal-list-item?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-nominal-list-item)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-nominal-list-item)](https://jsr.io/@cffnpwr/textlint-rule-nominal-list-item)

A textlint rule that detects list items that do not end with a noun (体言止め).

[日本語のREADMEはこちら](./README-ja.md)

When the endings of list items differ from item to item, as in 「〜する」, 「〜します」, and
「〜です」, the items become harder to compare with one another. This rule classifies the end of each
item via morphological analysis (kuromoji) and reports items that end with a verb, an adjective, or
an auxiliary verb. Ordered lists are also inspected.

```markdown
<!-- NG -->
1. リポジトリをクローンします
2. 値を検証する

- 設定ファイルがない

<!-- OK -->
1. リポジトリのクローン
2. 値の検証

- 設定ファイルの不在
- `InvalidFormatError`: 書式が不正な場合
- 対応するOS: macOS
```

The rule inspects the end of the first paragraph directly under each list item. Items of nested
lists are inspected individually. After trailing whitespace, punctuation, and symbols (the full
stop, closing brackets, a colon, and so on) are removed, the last token is reported when it is a
verb, an adjective, or an auxiliary verb. At most one error is reported per item.

The following items are not reported.

- Items that end with a noun (including dependent nouns such as 「場合」, 「とき」, 「こと」, and
  「もの」)
- Items that end with the continuative form of a verb (「値を読み込み」)
- Items that end with 「なし」 (「制限なし」)
- Items that end with inline code, a link, or an image (including when only symbols follow it)
- Items that end with a part of speech other than a verb, an adjective, or an auxiliary verb, such
  as a particle or an adverb

Nominalized continuative forms such as 「読み込み」 and 「切り替え」 are analyzed as a noun in some
cases and as the continuative form of a verb in others. Because the two cannot be told apart, items
that end with the continuative form of a verb are treated as ending with a noun. 「なし」 is
analyzed as the classical dictionary form of an adjective, but it is treated as ending with a noun
because the word is used as a noun.

## How to Install

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-nominal-list-item
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-nominal-list-item
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-nominal-list-item
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-nominal-list-item
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-nominal-list-item
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-nominal-list-item
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-nominal-list-item
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-nominal-list-item
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-nominal-list-item
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-nominal-list-item
```

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-nominal-list-item": true
  }
}
```

## Options

```ts
interface Options {
  skipBlockQuote?: boolean;
}
```

| Option | Default | Description |
| --- | --- | --- |
| `skipBlockQuote` | `true` | Excludes content under quotes (BlockQuote) from inspection |

Specifying an unknown option key or an invalid value results in an error.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-nominal-list-item": {
      "skipBlockQuote": false
    }
  }
}
```

## License

[MIT](./LICENSE)
