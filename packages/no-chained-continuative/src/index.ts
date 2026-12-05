import type { TxtParagraphNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";
import type { KuromojiToken } from "kuromojin";

import { createBlockQuoteDepth, toMaskedStringSource, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
import { type } from "arktype";
import { tokenize } from "kuromojin";
import { SentenceSplitterSyntax, splitAST } from "sentence-splitter";

const optionsSchema = type({
  "+": "reject",
  "max?": "number.integer >= 0",
  "skipBlockQuote?": "boolean",
  "severity?": "unknown",
});

export type Options = {
  max?: number;
  skipBlockQuote?: boolean;
};

// optionsSchema（実行時バリデータ）と公開型Optionsの同期をコンパイル時の保証対象とするための型
type Expect<T extends true> = T;
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _AssertOptions = Expect<Equals<Options, Omit<typeof optionsSchema.infer, "severity">>>;

const defaultMax = 1;

// sentence-splitter 5.1.0がtextlint 15系と異なる型定義（@textlint/ast-node-types@13）を要求するための変換（構造は互換）
const splitParagraph = (node: TxtParagraphNode) => splitAST(node as unknown as Parameters<typeof splitAST>[0]);

// IPAdicが「〜ず」（助動詞「ぬ」）の活用形を「連用形」ではなく「連用ニ接続」とするための個別判定
const isContinuativeForm = (token: KuromojiToken): boolean => {
  if (token.pos !== "動詞" && token.pos !== "助動詞") {
    return false;
  }
  if (token.conjugated_form === "連用形") {
    return true;
  }
  return token.pos === "助動詞" && token.basic_form === "ぬ" && token.conjugated_form === "連用ニ接続";
};

type TokenRange = { start: number; end: number; };

// 連用中止（動詞・助動詞の連用形の直後が読点）のトークンの範囲の一覧
const findContinuatives = (tokens: readonly KuromojiToken[]): TokenRange[] => {
  const found: TokenRange[] = [];
  // kuromojinのword_positionがサロゲートペアを1文字と数えるため、表層形の長さの累積をUTF-16単位の位置として使用
  let index = 0;
  tokens.forEach((token, tokenIndex) => {
    const start = index;
    index += token.surface_form.length;
    if (isContinuativeForm(token) && tokens[tokenIndex + 1]?.surface_form === "、") {
      found.push({ start, end: index });
    }
  });
  return found;
};

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator } = context;
  const max = options.max ?? defaultMax;
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const blockQuote = createBlockQuoteDepth();

  const checkParagraph = async (node: TxtParagraphNode): Promise<void> => {
    // 形態素解析の待機中に走査が進むため、引用配下の判定を待機の前に実施
    if (skipBlockQuote && blockQuote.isInside()) {
      return;
    }
    const base = node.range[0];
    const sentences = splitParagraph(node).children.filter(
      (child) => child.type === SentenceSplitterSyntax.Sentence,
    );
    for (const sentence of sentences) {
      const source = toMaskedStringSource(sentence);
      const continuatives = findContinuatives(await tokenize(source.toString()));
      const target = continuatives[max];
      if (target === undefined) {
        continue;
      }
      const start = source.originalIndexFromIndex(target.start);
      // 終端の位置はマークアップの境界でずれるため、末尾の文字の位置から算出
      const last = source.originalIndexFromIndex(target.end - 1);
      if (start === undefined || last === undefined) {
        continue;
      }
      const sentenceOffset = sentence.range[0] - base;
      report(
        node,
        new RuleError(
          `1文の中で連用中止（動詞・助動詞の連用形＋読点）が${continuatives.length}回使われています。${max}回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。`,
          { padding: locator.range([sentenceOffset + start, sentenceOffset + last + 1]) },
        ),
      );
    }
  };

  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    [Syntax.Paragraph]: checkParagraph,
  };
};

export default rule;
