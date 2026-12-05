# @cffnpwr/textlint-rule-no-successive-no-particle

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-no-particle?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-no-particle)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-no-particle)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-no-particle)

助詞「の」が3回以上連続する名詞句を検出するtextlintルールです。

[README.md for English is available here](./README.md).

「AのBのCのD」のように「の」が続く名詞句は、語と語の修飾関係を読み取りにくくします。
「の」の連続を2回までにし、語を言い換えるか文を分ける書き方を促します。

```markdown
<!-- NG -->
リポジトリの設定の変更の履歴を確認する。

<!-- OK -->
リポジトリの設定の変更を確認する。
リポジトリの設定について、変更履歴を確認する。
設定の値を読むのは起動時の処理の役割である。
```

形態素解析（[kuromojin](https://github.com/azu/kuromojin)）の結果をもとに、助詞「の」の連続を数えます。
数える対象は、品詞が助詞で細分類が連体化（「設定の値」）または格助詞（「私の書いた本」）の「の」です。
準体助詞の「の」（「読むのは」。IPAdicでは名詞・非自立）・終助詞の「の」・「ので」「のに」「のみ」に含まれる「の」は数えません。

「の」と「の」の間が次のトークンだけのとき、連続として数えます。

- 名詞（数・接尾・非自立の名詞を含む）
- 接頭詞（「新機能」の「新」等）
- 括弧・空白・改行
- 数に続く「つ」（「3つ」。IPAdicでは助動詞に分類されるため）
- 辞書にない漢字等、文字を含む記号（「𠮟」等。IPAdicでは記号・一般に分類されるため）

それ以外のトークン（ほかの助詞・動詞・形容詞・読点・句点等）が入ると、連続を数え直します。

連続が`max`を超えたとき、`max + 1`個目の「の」を報告します。
1つの連続につき報告は1件です。

対象は段落・見出し・テーブルセルです。
箇条書きの項目は段落として検査します。
判定は強調・リンクなどのマークアップを除いた本文テキスト上で行います。
インラインコード・HTML・画像は同じ長さのダミー文字に置き換えて判定するため、内部の「の」は数えず、全体を1つの名詞として扱います（例: `` `config`の値の型の名前 ``は検出します）。
コードブロックは検査しません。

既存の[textlint-rule-no-doubled-joshi](https://github.com/textlint-ja/textlint-rule-no-doubled-joshi)は連体化の「の」の重複を既定で許容するため、「の」の連続を検出しません。
本ルールはその補完です。

## インストール

### npm

```sh
npm install --save-dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
npx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### yarn

```sh
yarn add --dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
yarn dlx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### pnpm

```sh
pnpm add --save-dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
pnpm dlx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### Bun

```sh
bun add --dev @cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
bunx jsr add -D @cffnpwr/textlint-rule-no-successive-no-particle
```

### Deno

```sh
deno add --dev npm:@cffnpwr/textlint-rule-no-successive-no-particle
```

or

```sh
deno add --dev jsr:@cffnpwr/textlint-rule-no-successive-no-particle
```

## 使い方

`.textlintrc.json`に追加します。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-no-particle": true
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
| `max` | `2` | 連続を許容する「の」の数。1以上の整数で指定する |
| `skipBlockQuote` | `true` | 引用（BlockQuote）配下を検査対象から外す |

不明なオプションキーや不正な値を指定するとエラーになります。

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-successive-no-particle": {
      "max": 3
    }
  }
}
```

## ライセンス

[MIT](./LICENSE)
