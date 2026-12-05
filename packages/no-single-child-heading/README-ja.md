# @cffnpwr/textlint-rule-no-single-child-heading

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-single-child-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-single-child-heading)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-single-child-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-single-child-heading)

下位の見出しが1つだけの階層を検出するtextlintルールです。

[README.md for English is available here](./README.md).

下位の見出しが1つだけの場合、その見出しは内容を分ける役割を持ちません。
下位の見出しを立てずに、上位の見出しの本文として書く書き方を促します。

```markdown
<!-- NG -->
# レート制限

## 設計

本文

## 検討した代替案

### スライディングウィンドウ方式

本文

<!-- OK -->
# レート制限

## 設計

本文

## 検討した代替案

### スライディングウィンドウ方式

本文

### 固定ウィンドウ方式

本文
```

NGの例では、「検討した代替案」の下位の見出しが「スライディングウィンドウ方式」の1つだけであるため、`### スライディングウィンドウ方式`を報告します。
「検討した代替案」の下位の見出しがない場合も報告しません。

ある見出しの下位の見出しは、次の手順で求めます。

1. その見出しの後から、同じレベルかより浅いレベルの見出しが現れるまでを範囲とする
2. 範囲にある見出しのうち、最も浅いレベルの見出しを下位の見出しとする

レベルを飛ばした見出しも下位の見出しとして扱います。
H2の範囲にH4が1つだけある場合は、そのH4を報告します。

下位の見出しがちょうど1つである場合に、その下位の見出し全体を報告します。
報告は上位の見出し1つにつき1件です。

文書の最上位（どの見出しの配下でもない範囲）は判定しません。
このため、文書にH1が1つだけあることは報告しません。
H1の下位の見出し（H2）が1つだけである場合は報告します。

Setext形式の見出し（下線で書く見出し）も階層に数えます。

## インストール

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-single-child-heading
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-single-child-heading
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-single-child-heading
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-single-child-heading
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-single-child-heading
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-single-child-heading
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-single-child-heading
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-single-child-heading
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-single-child-heading
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-single-child-heading
```

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-single-child-heading": true
  }
}
```

## オプション

```ts
interface Options {
  checkTopLevelHeading?: boolean;
  skipBlockQuote?: boolean;
}
```

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `checkTopLevelHeading` | `true` | 文書で最も浅いレベルの見出しについて、下位の見出しの数を判定する。`false`を指定すると、文書で最も浅いレベルの見出し（H1から始まる文書ではH1）の直下は判定しない |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下の見出しを階層の計算から除く |

不明なオプションキーや不正な値を指定するとエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-single-child-heading": {
      "checkTopLevelHeading": false
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
