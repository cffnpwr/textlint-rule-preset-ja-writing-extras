# @cffnpwr/textlint-rule-no-mixed-sentence-style

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-mixed-sentence-style?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-mixed-sentence-style)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-mixed-sentence-style)](https://jsr.io/@cffnpwr/textlint-rule-no-mixed-sentence-style)

同じ種類の要素（本文・箇条書き・見出し）の中での敬体（です・ます）と常体（だ・である）の混在を検出するtextlintルールです。

[README.md for English is available here](./README.md).

文体が文によって変わると、読み手は書き手の立場や文書の性格を読み取りにくくなります。
本ルールは文末の述語を形態素解析（kuromoji）で判定するため、「使う」「ない」のように動詞・形容詞の基本形で終わる常体の文も検出します。

```markdown
<!-- NG -->
CLIは設定ファイルを読み込みます。
値がない場合、CLIは既定値を使う。

<!-- OK -->
CLIは設定ファイルを読み込みます。
値がない場合、CLIは既定値を使います。
```

文は、文末の述語の形で敬体・常体・判定なしに分類します。

| 分類 | 文末の形 | 例 |
| --- | --- | --- |
| 敬体 | 助動詞「です」「ます」の活用形、「ください」 | です・でした・でしょう・ます・ました・ません・ませんでした・ましょう・ください |
| 常体 | 動詞・形容詞・助動詞の基本形と命令形 | 使う・使った・ない・速い・だ・である・だった・使え |
| 判定なし | 上記以外 | 体言止め・「読み込み」等の連用形・「なし」・「べき」 |

文末の判定では次のように扱います。

- 文末の空白・約物・記号（句点・コロン等）を取り除いてから判定する
- 文末の括弧書き（「値を返します（既定値を使う）。」）は取り除き、括弧の前の述語で判定する
- 文の全体が括弧で囲まれている場合は、括弧の中の文末で判定する
- 文末の終助詞（「使いますか」の「か」・「便利ですね」の「ね」）は取り除き、その前の述語で判定する
- 「」『』で終わる文は判定なしにする
- 「」の中の文（「彼は「使う。」と言いました。」の「使う。」）は独立した文として数えない
- インラインコード・HTML・画像はダミーの文字に置き換えるため、これらで終わる文は判定なしになる
- 文の途中の「〜ですが、」「〜であり、」は判定に使わない

敬体と常体の文は、要素の種類ごとに文書全体で数えます。

| 種類 | 対象 |
| --- | --- |
| 本文 | 箇条書き・見出し・表の外の段落 |
| 箇条書き | 箇条書きの項目の中の段落（入れ子の項目・2つ目以降の段落を含む） |
| 見出し | 見出し |

ある種類に敬体と常体の両方がある場合、数が少ないほうの文体の文を全て報告します。
同数の場合は常体の文を報告します。
種類が異なれば混在とは扱わないため、本文が敬体・箇条書きが常体の文書は報告しません。
報告の範囲は文末の述語のトークン（「ました」の場合は「た」）です。
表のセル・コードブロックは判定しません。

既存の[textlint-rule-no-mix-dearu-desumasu](https://github.com/textlint-ja/textlint-rule-no-mix-dearu-desumasu)は「です・ます」と「である」を対象にしており、動詞の基本形で終わる常体の文を検出しません。
本ルールはその補完です。

## インストール

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-mixed-sentence-style
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-mixed-sentence-style
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-mixed-sentence-style
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-mixed-sentence-style
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-mixed-sentence-style
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-mixed-sentence-style
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-mixed-sentence-style
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-mixed-sentence-style
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-mixed-sentence-style
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-mixed-sentence-style
```

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-mixed-sentence-style": true
  }
}
```

## オプション

```ts
interface Options {
  preferInBody?: "polite" | "plain";
  preferInList?: "polite" | "plain";
  preferInHeader?: "polite" | "plain";
  skipBlockQuote?: boolean;
}
```

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `preferInBody` | なし | 本文の文体。`"polite"`（敬体）または`"plain"`（常体） |
| `preferInList` | なし | 箇条書きの文体。`"polite"`（敬体）または`"plain"`（常体） |
| `preferInHeader` | なし | 見出しの文体。`"polite"`（敬体）または`"plain"`（常体） |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下を検査対象から外す |

`preferInBody`・`preferInList`・`preferInHeader`を指定した種類では、文の数に関係なく、指定と異なる文体の文を全て報告します。
指定しない種類では、数が少ないほうの文体の文を報告します。
`skipBlockQuote`を`false`にすると、引用の中の段落・見出しも、その種類（本文・箇条書き・見出し）の文として数えます。

不明なオプションキーや不正な値を指定するとエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-mixed-sentence-style": {
      "preferInBody": "polite",
      "preferInList": "plain"
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
