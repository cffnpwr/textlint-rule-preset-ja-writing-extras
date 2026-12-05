import type { TxtHeaderNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";

import { createBlockQuoteDepth, toMaskedStringSource, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
import { matchPatterns } from "@textlint/regexp-string-matcher";
import { type } from "arktype";

const optionsSchema = type({
  "+": "reject",
  "allows?": "string[]",
  "skipBlockQuote?": "boolean",
  "severity?": "unknown",
});

export type Options = {
  allows?: string[];
  skipBlockQuote?: boolean;
};

// optionsSchema（実行時バリデータ）と公開型Optionsの同期をコンパイル時に保証
type Expect<T extends true> = T;
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _AssertOptions = Expect<Equals<Options, Omit<typeof optionsSchema.infer, "severity">>>;

const digit = "[0-9０-９]";
const kanjiNumeral = "[〇一二三四五六七八九十百千]";

// ①〜⑳・⑴〜⒇・⒈〜⒛・⓪・⓵〜⓾・⓿・❶〜➓・㉑〜㉟・㊱〜㊿
const enclosedNumberPattern = /^[①-⒛⓪⓵-⓿❶-➓㉑-㉟㊱-㊿]\s*/u;

const parenthesizedNumberPattern = new RegExp(`^[(（]${digit}+[)）]\\s*`, "u");

// 「第1条件」「第2部門」のような複合語を除くため、助数詞の直後に区切りか終端を要求
const ordinalPattern = new RegExp(
  `^第(?:${digit}+|${kanjiNumeral}+)[章節項部編条款](?:[:：.．、]\\s*|\\s+|$)`,
  "u",
);

// 「手順1と手順2の違い」のような文中の言及を除くため、番号の直後に区切りか終端を要求
const labeledNumberPattern = new RegExp(
  `^(?:手順|ステップ|フェーズ|step|phase)\\s*${digit}+(?:[.．]${digit}+)*(?:[:：、)）]\\s*|[.．](?!${digit})\\s*|\\s+|$)`,
  "iu",
);

const dottedNumberPattern = new RegExp(`^${digit}+(?:[.．]${digit}+)*`, "u");

// 「1.概要」のような空白のない半角ピリオドは小数・バージョン番号の途中と区別できないため対象外
const trailingPeriodPattern = /^(?:\.(?=\s|$)|．)\s*/u;

// 「1:1」「1、2、3」のような数字の並びを除くため、コロンと読点の直後の数字を拒否
const separatorPattern = new RegExp(
  `^(?:[)）]\\s*|:(?:\\s+|$)|：(?!${digit})\\s*|、(?!${digit})\\s*|\\s+)`,
  "u",
);

// ピリオドでつないだ数字がこの個数以上で、直後に語が続かない場合はバージョン番号とする
const versionComponentCount = 3;

const leadingLetterPattern = /^\p{L}/u;

// 見出しのテキストの先頭にある番号部分の長さ（番号でない場合は0）
const numberPrefixLength = (text: string): number => {
  for (const pattern of [enclosedNumberPattern, parenthesizedNumberPattern, ordinalPattern, labeledNumberPattern]) {
    const matched = pattern.exec(text);
    if (matched !== null) {
      return matched[0].length;
    }
  }
  const dotted = dottedNumberPattern.exec(text);
  if (dotted === null) {
    return 0;
  }
  const rest = text.slice(dotted[0].length);
  const period = trailingPeriodPattern.exec(rest);
  if (period !== null) {
    return dotted[0].length + period[0].length;
  }
  const separator = separatorPattern.exec(rest);
  if (separator === null) {
    return 0;
  }
  const length = dotted[0].length + separator[0].length;
  // 「1.2.0 (2024-01-01)」「1.2.0 - 2024-01-01」のような変更履歴の見出しを除外
  const isVersion = dotted[0].split(/[.．]/u).length >= versionComponentCount
    && !leadingLetterPattern.test(text.slice(length));
  return isVersion ? 0 : length;
};

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator, getSource } = context;
  const allows = options.allows ?? [];
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const blockQuote = createBlockQuoteDepth();

  const checkHeader = (node: TxtHeaderNode): void => {
    if (skipBlockQuote && blockQuote.isInside()) {
      return;
    }
    const source = toMaskedStringSource(node);
    const text = source.toString();
    const length = numberPrefixLength(text);
    if (length === 0) {
      return;
    }
    if (allows.length > 0 && matchPatterns(text, allows).length > 0) {
      return;
    }
    const original = getSource(node);
    const start = source.originalIndexFromIndex(0);
    const last = source.originalIndexFromIndex(length - 1);
    // 文字参照・バックスラッシュエスケープを含む見出しではStringSourceの位置がずれるため、元のテキストとの照合で検証
    const isLocated = start !== undefined
      && last !== undefined
      && original[start] === text[0]
      && original[last] === text[length - 1];
    const range: [number, number] = isLocated ? [start, last + 1] : [0, original.length];
    report(
      node,
      new RuleError(
        `見出しに番号「${text.slice(0, length).trimEnd()}」が付いています。見出しから番号を外し、順序のある手順は番号付きの箇条書きで書いてください。`,
        { padding: locator.range(range) },
      ),
    );
  };

  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    [Syntax.Header]: checkHeader,
  };
};

export default rule;
