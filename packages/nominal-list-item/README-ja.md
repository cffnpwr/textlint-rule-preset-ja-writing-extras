# @cffnpwr/textlint-rule-nominal-list-item

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-nominal-list-item?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-nominal-list-item)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-nominal-list-item)](https://jsr.io/@cffnpwr/textlint-rule-nominal-list-item)

体言止めで書かれていない箇条書きの項目を検出するtextlintルールです。

[README.md for English is available here](./README.md).

箇条書きの項目の文末が「〜する」「〜します」「〜です」のように項目ごとに異なると、項目どうしを見比べにくくなります。
本ルールは項目の末尾を形態素解析（kuromoji）で判定し、動詞・形容詞・助動詞で終わる項目を報告します。
番号付きの箇条書きも対象です。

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

判定するのは、各項目の直下にある最初の段落の末尾です。
入れ子の箇条書きの項目もそれぞれ判定します。
末尾の空白・約物・記号（句点・閉じ括弧・コロン等）を取り除いた後の最後のトークンが動詞・形容詞・助動詞の場合に、そのトークンを報告します。
報告は1項目につき1件です。

次の項目は報告しません。

- 名詞で終わる項目（「場合」「とき」「こと」「もの」等の非自立の名詞を含む）
- 動詞の連用形で終わる項目（「値を読み込み」）
- 「なし」で終わる項目（「制限なし」）
- インラインコード・リンク・画像で終わる項目（後ろに記号だけが続く場合を含む）
- 助詞・副詞等の、動詞・形容詞・助動詞以外の品詞で終わる項目

「読み込み」「切り替え」のような連用形が名詞化した語は、形態素解析の結果が名詞になる場合と動詞の連用形になる場合があります。
両者を区別できないため、動詞の連用形で終わる項目は体言止めとして扱います。
「なし」は形態素解析の結果が形容詞の文語基本形になりますが、名詞として使う語のため体言止めとして扱います。

## インストール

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

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-nominal-list-item": true
  }
}
```

## オプション

```ts
interface Options {
  skipBlockQuote?: boolean;
}
```

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下を検査対象から外す |

不明なオプションキーや不正な値を指定するとエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-nominal-list-item": {
      "skipBlockQuote": false
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
