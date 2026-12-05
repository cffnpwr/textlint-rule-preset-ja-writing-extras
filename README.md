# textlint-rule-preset-ja-writing-extras

[![GitHub License](https://img.shields.io/github/license/cffnpwr/textlint-rule-preset-ja-writing-extras?style=flat)](./LICENSE)

A monorepo of additional [textlint](https://textlint.org/) rules for Japanese writing, plus a
preset that bundles them.

These rules cover writing-style checks that existing Japanese presets do not: banning dashes in
prose, enforcing one sentence per line, restricting arbitrary in-paragraph line breaks, and
flagging repeated additive conjunctions. Use the preset to enable them all at once, or install a
single rule package on its own.

[日本語のREADMEはこちら](./README-ja.md)

## Packages

| Package | Description | Autofix | npm | JSR |
| --- | --- | --- | --- | --- |
| [preset-ja-writing-extras](./packages/preset-ja-writing-extras) | Preset bundling the rules below | Per bundled rule | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-preset-ja-writing-extras?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-preset-ja-writing-extras) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-preset-ja-writing-extras)](https://jsr.io/@cffnpwr/textlint-rule-preset-ja-writing-extras) |
| [no-dash](./packages/no-dash) | Detects dashes (`—` `―` `–`) in prose, headings, and table cells | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-dash?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-dash) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-dash)](https://jsr.io/@cffnpwr/textlint-rule-no-dash) |
| [sentence-per-line](./packages/sentence-per-line) | Detects lines that contain more than one sentence | Supported (`--fix`) | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-sentence-per-line?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-sentence-per-line) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-sentence-per-line)](https://jsr.io/@cffnpwr/textlint-rule-sentence-per-line) |
| [no-arbitrary-line-break](./packages/no-arbitrary-line-break) | Detects in-paragraph line breaks that are not right after an allowed delimiter | Supported (`--fix`) | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-arbitrary-line-break?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-arbitrary-line-break) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-arbitrary-line-break)](https://jsr.io/@cffnpwr/textlint-rule-no-arbitrary-line-break) |
| [no-doubled-additive-conjunction](./packages/no-doubled-additive-conjunction) | Detects repeated additive conjunctions (さらに / また / 加えて) within a paragraph | Suggestions only (not applied by `--fix`) | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-doubled-additive-conjunction?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-doubled-additive-conjunction) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-doubled-additive-conjunction)](https://jsr.io/@cffnpwr/textlint-rule-no-doubled-additive-conjunction) |
| [no-successive-sentence-ending](./packages/no-successive-sentence-ending) | Detects five or more consecutive sentences ending with the same word | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-sentence-ending?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-sentence-ending) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-sentence-ending)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-sentence-ending) |
| [no-chained-continuative](./packages/no-chained-continuative) | Detects a sentence in which three or more clauses are joined by the continuative form (連用中止) | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-chained-continuative?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-chained-continuative) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-chained-continuative)](https://jsr.io/@cffnpwr/textlint-rule-no-chained-continuative) |
| [no-successive-no-particle](./packages/no-successive-no-particle) | Detects noun phrases in which the particle 「の」 appears three or more times in a row | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-successive-no-particle?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-successive-no-particle) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-successive-no-particle)](https://jsr.io/@cffnpwr/textlint-rule-no-successive-no-particle) |
| [no-mixed-sentence-style](./packages/no-mixed-sentence-style) | Detects mixing of the polite style (敬体, です・ます) and the plain style (常体, だ・である) within the same kind of element (body text, list items, or headings) | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-mixed-sentence-style?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-mixed-sentence-style) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-mixed-sentence-style)](https://jsr.io/@cffnpwr/textlint-rule-no-mixed-sentence-style) |
| [nominal-list-item](./packages/nominal-list-item) | Detects list items that do not end with a noun (体言止め) | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-nominal-list-item?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-nominal-list-item) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-nominal-list-item)](https://jsr.io/@cffnpwr/textlint-rule-nominal-list-item) |
| [no-numbered-heading](./packages/no-numbered-heading) | Detects headings that start with a number | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-numbered-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-numbered-heading) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-numbered-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-numbered-heading) |
| [no-single-child-heading](./packages/no-single-child-heading) | Detects a heading level that contains only one subheading | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-single-child-heading?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-single-child-heading) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-single-child-heading)](https://jsr.io/@cffnpwr/textlint-rule-no-single-child-heading) |
| [no-emoji](./packages/no-emoji) | Detects the use of emoji in body text, headings, list items, and table cells | Not supported | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-no-emoji?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-no-emoji) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-no-emoji)](https://jsr.io/@cffnpwr/textlint-rule-no-emoji) |
| [shared](./packages/shared) | Internal utilities shared by the rules (not intended for standalone use) | N/A | [![npm](https://img.shields.io/npm/v/%40cffnpwr%2Ftextlint-rule-preset-ja-writing-extras-shared?style=flat)](https://www.npmjs.com/package/@cffnpwr/textlint-rule-preset-ja-writing-extras-shared) | [![JSR](https://jsr.io/badges/@cffnpwr/textlint-rule-preset-ja-writing-extras-shared)](https://jsr.io/@cffnpwr/textlint-rule-preset-ja-writing-extras-shared) |

Each package README documents its detection conditions and options.

## License

[MIT](./LICENSE)
