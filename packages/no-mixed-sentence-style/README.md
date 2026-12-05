# @cffnpwr/textlint-rule-no-mixed-sentence-style

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-mixed-sentence-style?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-mixed-sentence-style)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-mixed-sentence-style)](https://jsr.io/@cffnpwr/textlint-rule-no-mixed-sentence-style)

A textlint rule that detects mixing of the polite style (敬体, です・ます) and the plain style (常体,
だ・である) within the same kind of element (body text, list items, or headings).

[日本語のREADMEはこちら](./README-ja.md)

When the style changes from sentence to sentence, readers have a harder time reading the writer's
stance and the nature of the document. This rule classifies the predicate at the end of each
sentence via morphological analysis (kuromoji), so it also detects plain-style sentences that end
with the dictionary form of a verb or an adjective, such as 「使う」 or 「ない」.

```markdown
<!-- NG -->
CLIは設定ファイルを読み込みます。
値がない場合、CLIは既定値を使う。

<!-- OK -->
CLIは設定ファイルを読み込みます。
値がない場合、CLIは既定値を使います。
```

Each sentence is classified as polite, plain, or unclassified by the form of its final predicate.

| Class | Sentence ending | Examples |
| --- | --- | --- |
| Polite | A conjugated form of the auxiliary verbs 「です」 or 「ます」, or 「ください」 | です, でした, でしょう, ます, ました, ません, ませんでした, ましょう, ください |
| Plain | The dictionary form or the imperative form of a verb, an adjective, or an auxiliary verb | 使う, 使った, ない, 速い, だ, である, だった, 使え |
| Unclassified | Anything else | Sentences ending with a noun, a continuative form such as 「読み込み」, 「なし」, 「べき」 |

The sentence ending is handled as follows.

- Trailing whitespace, punctuation, and symbols (the full stop, a colon, and so on) are removed
  before classification
- A parenthetical at the end of a sentence (「値を返します（既定値を使う）。」) is removed, and the
  predicate before the parenthetical is classified
- When the whole sentence is enclosed in parentheses, the ending inside the parentheses is classified
- Sentence-final particles (「か」 in 「使いますか」, 「ね」 in 「便利ですね」) are removed, and the
  predicate before them is classified
- A sentence that ends with 」 or 』 is unclassified
- A sentence inside 「」 (「使う。」 in 「彼は「使う。」と言いました。」) is not counted as a separate
  sentence
- Inline code, HTML, and images are replaced with dummy characters, so a sentence that ends with one
  of them is unclassified
- Mid-sentence forms such as 「〜ですが、」 and 「〜であり、」 are not used for classification

Polite and plain sentences are counted across the whole document for each kind of element.

| Kind | Target |
| --- | --- |
| Body | Paragraphs outside list items, headings, and tables |
| List | Paragraphs inside list items (including nested items and second and later paragraphs) |
| Heading | Headings |

When a kind contains both polite and plain sentences, every sentence in the less frequent style is
reported. When the counts are equal, the plain sentences are reported. Different kinds are not
treated as a mixture, so a document with polite body text and plain list items is not reported. The
reported range is the final predicate token (「た」 for 「ました」). Table cells and code blocks are
not inspected.

The existing
[textlint-rule-no-mix-dearu-desumasu](https://github.com/textlint-ja/textlint-rule-no-mix-dearu-desumasu)
targets 「です・ます」 and 「である」, and does not detect plain-style sentences that end with the
dictionary form of a verb. This rule complements it.

## How to Install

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

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-mixed-sentence-style": true
  }
}
```

## Options

```ts
interface Options {
  preferInBody?: "polite" | "plain";
  preferInList?: "polite" | "plain";
  preferInHeader?: "polite" | "plain";
  skipBlockQuote?: boolean;
}
```

| Option | Default | Description |
| --- | --- | --- |
| `preferInBody` | none | The style of body text. `"polite"` (敬体) or `"plain"` (常体) |
| `preferInList` | none | The style of list items. `"polite"` (敬体) or `"plain"` (常体) |
| `preferInHeader` | none | The style of headings. `"polite"` (敬体) or `"plain"` (常体) |
| `skipBlockQuote` | `true` | Excludes content under quotes (BlockQuote) from inspection |

For a kind with `preferInBody`, `preferInList`, or `preferInHeader` specified, every sentence in a
style different from the specified one is reported regardless of the counts. For a kind without it,
the sentences in the less frequent style are reported. When `skipBlockQuote` is `false`, paragraphs
and headings inside quotes are also counted as sentences of their kind (body, list, or heading).

Specifying an unknown option key or an invalid value results in an error.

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

## License

[MIT](./LICENSE)
