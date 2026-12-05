# @cffnpwr/textlint-rule-no-single-child-heading

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)
[![npm Version](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-single-child-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-single-child-heading)
[![JSR Version](https://jsr.io/badges/@cffnpwr/textlint-rule-no-single-child-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-single-child-heading)

A textlint rule that detects a heading level that contains only one subheading.

[日本語のREADMEはこちら](./README-ja.md)

When a heading has only one subheading, that subheading does not divide the content.
This rule encourages writing the content as the body of the parent heading without adding the
subheading.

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

In the NG example, 「検討した代替案」 has only one subheading, 「スライディングウィンドウ方式」, so
`### スライディングウィンドウ方式` is reported. A heading with no subheadings is not reported
either.

The subheadings of a heading are determined as follows.

1. The scope is from just after the heading to the next heading of the same or a shallower level
2. Among the headings in the scope, those of the shallowest level are the subheadings

A heading that skips levels is also treated as a subheading. When the scope of an H2 contains only
a single H4, that H4 is reported.

When a heading has exactly one subheading, the whole subheading is reported. At most one error is
reported per parent heading.

The top level of the document (the scope that is not under any heading) is not checked. Therefore,
a document with a single H1 is not reported. When an H1 has only one subheading (H2), it is
reported.

Setext headings (headings written with an underline) are also counted in the hierarchy.

## How to Install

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

## How to Use

Add it to `.textlintrc.json`.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-single-child-heading": true
  }
}
```

## Options

```ts
interface Options {
  checkTopLevelHeading?: boolean;
  skipBlockQuote?: boolean;
}
```

| Option | Default | Description |
| --- | --- | --- |
| `checkTopLevelHeading` | `true` | Checks the number of subheadings of the headings of the shallowest level in the document. With `false`, the headings directly under the headings of the shallowest level in the document (H1 in a document that starts with H1) are not checked |
| `skipBlockQuote` | `true` | Excludes headings under quotes (BlockQuote) from the hierarchy |

Specifying an unknown option key or an invalid value results in an error.

```json
{
  "rules": {
    "@cffnpwr/textlint-rule-no-single-child-heading": {
      "checkTopLevelHeading": false
    }
  }
}
```

## License

[MIT](./LICENSE)
