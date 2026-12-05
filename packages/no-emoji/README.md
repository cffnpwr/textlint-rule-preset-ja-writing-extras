# @cffnpwr/textlint-rule-no-emoji

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-emoji?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-emoji)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-emoji)](https://jsr.io/@cffnpwr/textlint-rule-no-emoji)

A textlint rule that detects the use of emoji in body text, headings, list items, and table cells.

[日本語のREADMEはこちら](./README-ja.md)

It encourages writing the content in prose instead of emphasizing or decorating it with emoji.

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

Emoji are identified by Unicode properties. The following characters and sequences are detected as
emoji.

- Characters whose default presentation is emoji (`Emoji_Presentation`, such as `✅` `🎉` `🚀`)
- Characters switched to emoji presentation by the variation selector U+FE0F
  (`Extended_Pictographic` followed by U+FE0F, such as `⚠️` `❤️` `©️`)
- Flags (pairs of Regional Indicators) and subdivision flags made of tag characters
- Sequences joined by ZWJ (U+200D), such as `👨‍👩‍👧‍👦` `🏳️‍🌈`
- Characters with a skin tone modifier, such as `👍🏽`
- Keycaps, such as `1️⃣` `#️⃣`

A flag, a ZWJ sequence, a character with a skin tone modifier, or a keycap is reported as a single
emoji covering the whole sequence. Consecutive emoji are reported one by one.

Symbols whose default presentation is not emoji, such as 「©」「®」「™」「→」「✓」「※」「○」「×」「⚠」,
are not detected unless U+FE0F follows them. Characters switched to text presentation by the
variation selector U+FE0E (such as `✅︎`) are not detected either.

Paragraphs, headings, and table cells are inspected. List items are inspected as paragraphs.
Detection is performed on the body text with markup such as emphasis and links removed. Emoji inside
inline code, code blocks, HTML, and images are not detected.

The existing
[@textlint-ja/textlint-rule-preset-ai-writing](https://github.com/textlint-ja/textlint-rule-preset-ai-writing)
detects emoji in list items (`no-ai-list-formatting`) and combinations of emoji and bold text
(`no-ai-emphasis-patterns`). This rule complements them by detecting emoji regardless of position
or combination.

## How to Install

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

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-emoji": true
  }
}
```

## Options

```ts
interface Options {
  allows?: string[];
  skipBlockQuote?: boolean;
}
```

| Option | Default | Description |
| --- | --- | --- |
| `allows` | `[]` | A list of emoji not to report. A detected emoji is skipped when its whole sequence equals an entry. The presence or absence of the variation selector U+FE0F is ignored |
| `skipBlockQuote` | `true` | Excludes content under quotes (BlockQuote) from inspection |

Specifying an unknown option key or an invalid value results in an error.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-emoji": {
      "allows": ["✅", "⚠️"]
    }
  }
}
```

## License

[MIT](./LICENSE)
