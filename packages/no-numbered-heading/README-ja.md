# @cffnpwr/textlint-rule-no-numbered-heading

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-numbered-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-numbered-heading)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-numbered-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-numbered-heading)

番号を付けた見出しを検出するtextlintルールです。

[README.md for English is available here](./README.md).

見出しに番号を付けると、見出しを追加・削除・並べ替えるたびに番号の振り直しが必要になります。
見出しからは番号を外し、順序のある手順は番号付きの箇条書きで書く書き方を促します。

```markdown
<!-- NG -->
## 1. 概要

### 手順1: 証明書の発行

<!-- OK -->
## 概要

## 3つの方針
```

見出しのテキストの先頭が次のいずれかの形である場合に、番号の部分（`1. `・`手順1: `等）を報告します。
1つの見出しにつき報告は1件です。

| 形 | 例 |
| --- | --- |
| 数字と区切り | `1. 概要`・`1) 概要`・`1: 概要`・`1、概要`・`1 概要` |
| ピリオドでつないだ数字と区切り | `1.1 概要`・`1.1. 概要`・`1.1.1 概要` |
| 括弧で囲んだ数字 | `(1) 概要`・`（1）概要` |
| 囲み数字 | `① 概要` |
| 「第」と数字と助数詞（章・節・項・部・編・条・款） | `第1章 概要`・`第2節` |
| 語（手順・ステップ・フェーズ・Step・Phase）と数字 | `手順1: 証明書の発行`・`ステップ2 登録`・`Step 3: Deploy`・`Phase 1`・`フェーズ1` |

全角の数字（`１．概要`）は半角の数字と同じに扱います。
「第」に続く数字は漢数字（`第一章`）も対象です。
`Step`と`Phase`は大文字と小文字を区別しません。

次の見出しは検出しません。

- 数字の直後が区切り（ピリオドと空白・`)`・`:`と空白・`、`・空白）でない見出し（`3つの方針`・`2024年の変更`・`100件を超える場合`・`1.5倍の速度`・`1:1の対応`）
- 3つ以上の数字をピリオドでつないだバージョン番号で始まり、区切りの直後が文字でない見出し（`1.2.0`・`1.2.0 (2024-01-01)`・`1.2.0 - 2024-01-01`）。区切りの直後に文字が続く`1.1.1 概要`と、末尾にピリオドがある`1.2.3. 概要`は検出する
- 数字だけの見出し（`2024`）
- 番号が先頭にない見出し（`v1.2.0`・`HTTP/2の設定`・`IPv6`）
- 「第」と数字と助数詞の直後、または語と数字の直後に、区切りを挟まずに語が続く見出し（`第1条件の確認`・`手順1と手順2の違い`）
- 先頭がインラインコードである見出し

判定は強調・リンクなどのマークアップを除いた見出しのテキストで行うため、`## **1.** 概要`も検出します。
Setext形式の見出し（下線で書く見出し）も対象です。

番号の部分を元のテキストで特定できない場合（`## 1\. 概要`のようにバックスラッシュエスケープや文字参照を含む場合）は、見出し全体を報告します。

## インストール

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

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-numbered-heading": true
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
| `allows` | `[]` | 報告しない見出しを指定する文字列・パターンのリスト。[regexp-string-matcher](https://github.com/textlint/regexp-string-matcher)形式で、`"/pattern/"`による正規表現指定も可能。マークアップを除いた見出しのテキストに1つでも一致する箇所がある場合、その見出しを報告しない |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下を検査対象から外す |

不明なオプションキーや不正な値を指定するとエラーになります。
`allows`の正規表現には`g`フラグと`u`フラグが常に付きます。
`allows`に空文字列または解釈できない正規表現を指定した場合は、番号で始まる見出しを検査する時点でエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-numbered-heading": {
      "allows": ["Phase 1", "/^\\d{4} /"]
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
