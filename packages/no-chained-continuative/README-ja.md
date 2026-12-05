# @cffnpwr/textlint-rule-no-chained-continuative

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-chained-continuative?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-chained-continuative)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-chained-continuative)](https://jsr.io/@cffnpwr/textlint-rule-no-chained-continuative)

1文の中で連用中止によって3つ以上の節が続く状態を検出するtextlintルールです。

[README.md for English is available here](./README.md).

連用中止（「読み込み、」「変換し、」のように動詞の連用形で節を区切る書き方）は、節と節の関係（順序・原因・並列等）を示しません。
連用中止が続く文は、どの節がどの節に係るのかを読み取りにくくなります。

```markdown
<!-- NG -->
CLIはファイルを読み込み、形式を変換し、結果を保存する。

<!-- OK -->
CLIはファイルを読み込み、形式を変換する。
変換した結果を保存する。
```

連用中止として数えるのは、動詞・助動詞の連用形の直後に読点「、」が続く箇所です。
「であり、」（助動詞「ある」の連用形）と「〜せず、」（助動詞「ぬ」の連用形）も数えます。
次のものは数えません。

- 形容詞の連用形（「正しく、」）
- テ形（「読み込んで、」）
- 終止形に読点が続く箇所（「読み込みます、」）

品詞と活用形の判定には形態素解析（kuromoji・IPAdic）の結果を使います。
インラインコード・HTML・画像は判定のテキストに含めません。

1文の中の連用中止の数が`max`を超えたとき、`max + 1`個目の連用中止の語を報告します。
報告は1文につき1件です。
対象は段落の文で、箇条書きの中の文も含みます。

## インストール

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

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-chained-continuative": true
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
| `max` | `1` | 1文の中で許容する連用中止の数。0以上の整数で指定する |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下を検査対象から外す |

不明なオプションキーや不正な値を指定するとエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-chained-continuative": {
      "max": 2
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
