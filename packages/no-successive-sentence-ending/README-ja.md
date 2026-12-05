# @cffnpwr/textlint-rule-no-successive-sentence-ending

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-sentence-ending?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-sentence-ending)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-sentence-ending)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-sentence-ending)

文末の語が同じ文が5文以上続く状態を検出するtextlintルールです。

[README.md for English is available here](./README.md).

同じ文末が続く文章は単調になり、文と文の関係が読み取りにくくなります。
本ルールは文末の語を形態素解析で取り出し、同じ文末の文の連続を数えます。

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

文末の語は次の手順で決めます。

1. 文末の記号（句点・閉じ括弧・疑問符等）を除く
2. 末尾から助動詞・助詞・動詞の接尾と非自立を集める
3. その前の語が動詞・形容詞であれば、それも含める（名詞は含めない）
4. 集めた語の基本形を連結したものを比較に使う

たとえば「certbotを使う。」は「使う」、「Aです。」は「です」、「設定を読み込みます。」は「読み込む＋ます」、「変更する。」は「する」になります。
「読み込みます」と「変換します」は動詞が異なるため、別の文末として扱います。
体言止めの文は文末の語を持たない文として扱い、連続をそこで区切ります。

対象は本文の段落の文です。
箇条書き・表・コードブロックの中の文は数えず、連続の区切りにもしません。
段落をまたいで文書の順に数え、見出しで連続を区切ります。
インラインコード・HTML・画像は判定のテキストに含めないため、インラインコードで終わる文は体言止めと同じ扱いになります。

同じ文末の文が`max`を超えて連続したとき、`max + 1`番目の文の文末の語を報告します。
報告は1つの連続につき1件です。

## インストール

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

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-sentence-ending": true
  }
}
```

## オプション

```ts
interface Options {
  max?: number;
  skipBlockQuote?: boolean;
}
```

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `max` | `4` | 同じ文末の文の連続を許容する数。1以上の整数で指定する |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下を検査対象から外す |

不明なオプションキーや不正な値を指定するとエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-sentence-ending": {
      "max": 3
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
