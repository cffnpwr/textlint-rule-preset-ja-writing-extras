# @cffnpwr/textlint-rule-no-emoji

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-emoji?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-emoji)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-emoji)](https://jsr.io/@cffnpwr/textlint-rule-no-emoji)

地の文・見出し・箇条書き・テーブルセルでの絵文字の使用を検出するtextlintルールです。

[README.md for English is available here](./README.md).

絵文字による強調や装飾をやめ、伝える内容を文章で書くことを促します。

```markdown
<!-- NG -->
✅ テストは成功した。
テストは成功した🎉

## 🚀 はじめに

<!-- OK -->
テストは成功した。
A → B
`✅`
```

絵文字の判定はUnicodeのプロパティで行います。
次の文字・シーケンスを絵文字として検出します。

- 絵文字表示が既定の文字（`Emoji_Presentation`。`✅` `🎉` `🚀`等）
- 異体字セレクタU+FE0Fで絵文字表示にした文字（`Extended_Pictographic`にU+FE0Fが続くもの。`⚠️` `❤️` `©️`等）
- 国旗（Regional Indicatorの対）と、タグ文字による地域の旗
- ZWJ（U+200D）でつないだシーケンス（`👨‍👩‍👧‍👦` `🏳️‍🌈`等）
- 肌の色の修飾子が付いた文字（`👍🏽`等）
- キーキャップ（`1️⃣` `#️⃣`等）

国旗・ZWJシーケンス・肌の色の修飾子・キーキャップは、シーケンス全体を1つの絵文字として1件で報告します。
連続する絵文字は1つずつ報告します。

「©」「®」「™」「→」「✓」「※」「○」「×」「⚠」のように、絵文字表示が既定でない記号は、U+FE0Fが続かない限り検出しません。
異体字セレクタU+FE0Eでテキスト表示にした文字（`✅︎`等）も検出しません。

対象は段落・見出し・テーブルセルです。
箇条書きの項目は段落として検査します。
判定は強調・リンクなどのマークアップを除いた本文テキスト上で行います。
インラインコード・コードブロック・HTML・画像の内部の絵文字は検出しません。

既存の[@textlint-ja/textlint-rule-preset-ai-writing](https://github.com/textlint-ja/textlint-rule-preset-ai-writing)は、リストアイテムの絵文字（`no-ai-list-formatting`）と、絵文字と太字の組み合わせ（`no-ai-emphasis-patterns`）を検出します。
本ルールは位置や組み合わせを問わず絵文字を検出し、これらを補完します。

## インストール

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-emoji
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-emoji
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-emoji
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-emoji
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-emoji
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-emoji
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-emoji
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-emoji
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-emoji
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-emoji
```

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-emoji": true
  }
}
```

## オプション

```ts
interface Options {
  allows?: string[];
  skipBlockQuote?: boolean;
}
```

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `allows` | `[]` | 報告しない絵文字のリスト。検出した絵文字のシーケンス全体と一致したものを報告しない。異体字セレクタU+FE0Fの有無は区別しない |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下を検査対象から外す |

不明なオプションキーや不正な値を指定するとエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-emoji": {
      "allows": ["✅", "⚠️"]
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
