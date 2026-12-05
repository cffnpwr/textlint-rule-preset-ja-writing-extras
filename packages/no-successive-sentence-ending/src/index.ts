import type { TxtParagraphNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";
import type { KuromojiToken } from "kuromojin";

import { createBlockQuoteDepth, createNodeDepth, toMaskedStringSource, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
import { type } from "arktype";
import { tokenize } from "kuromojin";
import { SentenceSplitterSyntax, splitAST } from "sentence-splitter";

const optionsSchema = type({
  "+": "reject",
  "max?": "number.integer >= 1",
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

const defaultMax = 4;

// sentence-splitter 5.1.0がtextlint 15系と異なる型定義（@textlint/ast-node-types@13）を要求するための変換（構造は互換）
const splitParagraph = (node: TxtParagraphNode) => splitAST(node as unknown as Parameters<typeof splitAST>[0]);

// IPAdicが半角の「.」「!」「)」等を記号ではなく名詞とするため、文字・数字を含まない表層形も文末の記号として扱うための判定
const symbolOnlyPattern = /^[^\p{L}\p{N}]+$/u;
const isTrailingSymbol = (token: KuromojiToken): boolean => token.pos === "記号" || symbolOnlyPattern.test(token.surface_form);

const dependentVerbDetails = new Set(["接尾", "非自立"]);

// 文末の語のうち、自立語に後続する付属的なトークン（助動詞・助詞・動詞の接尾/非自立）の判定
const isDependent = (token: KuromojiToken): boolean => token.pos === "助動詞"
  || token.pos === "助詞"
  || (token.pos === "動詞" && dependentVerbDetails.has(token.pos_detail_1));

const isPredicateHead = (token: KuromojiToken): boolean => token.pos === "動詞" || token.pos === "形容詞";

type PositionedToken = { token: KuromojiToken; start: number; end: number; };

type SentenceEnding = { key: string; surface: string; start: number; end: number; };

// 文末の語の抽出。体言止め等で述語のトークンがない文はundefined
const findSentenceEnding = (tokens: readonly KuromojiToken[]): SentenceEnding | undefined => {
  // kuromojinのword_positionがサロゲートペアを1文字と数えるため、表層形の長さの累積をUTF-16単位の位置として使用
  let offset = 0;
  const positioned: PositionedToken[] = tokens.map((token) => {
    const start = offset;
    offset += token.surface_form.length;
    return { token, start, end: offset };
  });
  let index = positioned.length - 1;
  while (index >= 0 && isTrailingSymbol((positioned[index] as PositionedToken).token)) {
    index -= 1;
  }
  const last = index;
  while (index >= 0 && isDependent((positioned[index] as PositionedToken).token)) {
    index -= 1;
  }
  if (index >= 0 && isPredicateHead((positioned[index] as PositionedToken).token)) {
    index -= 1;
  }
  const ending = positioned.slice(index + 1, last + 1);
  const first = ending[0];
  const final = ending.at(-1);
  if (first === undefined || final === undefined) {
    return undefined;
  }
  return {
    // 辞書にない語のbasic_formが「*」になるため、その場合は表層形を使用
    key: ending.map(({ token }) => (token.basic_form === "*" ? token.surface_form : token.basic_form)).join("+"),
    surface: ending.map(({ token }) => token.surface_form).join(""),
    start: first.start,
    end: final.end,
  };
};

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator } = context;
  const max = options.max ?? defaultMax;
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const blockQuote = createBlockQuoteDepth();
  const listItem = createNodeDepth();
  // 連続の区切りとなる見出しをundefinedで表した、文書の順の段落の一覧
  const blocks: (TxtParagraphNode | undefined)[] = [];

  const markSectionBoundary = (): void => {
    blocks.push(undefined);
  };

  const collectParagraph = (node: TxtParagraphNode): void => {
    if (listItem.isInside() || (skipBlockQuote && blockQuote.isInside())) {
      return;
    }
    blocks.push(node);
  };

  const reportSuccessiveEndings = async (): Promise<void> => {
    let previousKey: string | undefined;
    let count = 0;
    for (const block of blocks) {
      if (block === undefined) {
        previousKey = undefined;
        count = 0;
        continue;
      }
      const base = block.range[0];
      const sentences = splitParagraph(block).children.filter(
        (child) => child.type === SentenceSplitterSyntax.Sentence,
      );
      for (const sentence of sentences) {
        const source = toMaskedStringSource(sentence);
        const ending = findSentenceEnding(await tokenize(source.toString()));
        count = ending !== undefined && ending.key === previousKey ? count + 1 : 1;
        previousKey = ending?.key;
        if (ending === undefined || count !== max + 1) {
          continue;
        }
        const start = source.originalIndexFromIndex(ending.start);
        // 終端の位置はマークアップの境界でずれるため、末尾の文字の位置から算出
        const last = source.originalIndexFromIndex(ending.end - 1);
        if (start === undefined || last === undefined) {
          continue;
        }
        const sentenceOffset = sentence.range[0] - base;
        report(
          block,
          new RuleError(
            `「${ending.surface}」で終わる文が${count}文続いています。同じ文末の連続は${max}文までにしてください。文末の表現を変えるか、文をまとめてください。`,
            { padding: locator.range([sentenceOffset + start, sentenceOffset + last + 1]) },
          ),
        );
      }
    }
  };

  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    [Syntax.ListItem]: listItem.enter,
    [Syntax.ListItemExit]: listItem.exit,
    [Syntax.Header]: markSectionBoundary,
    [Syntax.Paragraph]: collectParagraph,
    // 非同期のハンドラーは完了の順序が保証されないため、段落をまたぐ連続の集計を文書の走査の完了後に実施
    [Syntax.DocumentExit]: reportSuccessiveEndings,
  };
};

export default rule;
