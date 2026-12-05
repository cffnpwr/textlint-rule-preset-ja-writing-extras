import type { TxtHeaderNode, TxtParagraphNode, TxtTableCellNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";

import { createBlockQuoteDepth, toMaskedStringSource, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
import { type } from "arktype";
import { tokenize } from "kuromojin";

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

// optionsSchema（実行時バリデータ）と公開型Optionsの同期をコンパイル時に保証
type Expect<T extends true> = T;
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _AssertOptions = Expect<Equals<Options, Omit<typeof optionsSchema.infer, "severity">>>;

const defaultMax = 2;

type Token = Awaited<ReturnType<typeof tokenize>>[number];

// IPAdicが助詞「の」に付ける細分類のうち名詞を修飾する用法（終助詞は対象外）
const countedParticleDetails = new Set(["連体化", "格助詞"]);

const isCountedParticle = (token: Token): boolean => token.pos === "助詞"
  && token.surface_form === "の"
  && countedParticleDetails.has(token.pos_detail_1);

// 名詞句の途中に現れても「の」の連続を区切らない記号の細分類
const transparentSymbolDetails = new Set(["括弧開", "括弧閉", "空白"]);

const letterPattern = /\p{L}/u;

// 「の」と「の」の間に現れても連続を区切らないトークンかの判定
const isNounPhrasePart = (token: Token, previous: Token | undefined): boolean => {
  if (token.pos === "名詞" || token.pos === "接頭詞") {
    return true;
  }
  if (token.pos === "記号") {
    // 辞書にない漢字（「𠮟」等）は記号・一般に分類されるため、文字を含む記号は名詞句の一部として扱う
    return transparentSymbolDetails.has(token.pos_detail_1) || letterPattern.test(token.surface_form);
  }
  // 「3つ」の「つ」はIPAdicで助動詞に分類されるため、数に続く場合だけ名詞句の一部として扱う
  return token.pos === "助動詞" && token.surface_form === "つ" && previous?.pos === "名詞" && previous.pos_detail_1 === "数";
};

type Chain = { count: number; reportIndex: number | undefined; };

type SourceTargetNode = TxtHeaderNode | TxtParagraphNode | TxtTableCellNode;

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator } = context;
  const max = options.max ?? defaultMax;
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const blockQuote = createBlockQuoteDepth();
  const check = async (node: SourceTargetNode) => {
    if (skipBlockQuote && blockQuote.isInside()) {
      return;
    }
    const source = toMaskedStringSource(node);
    const text = source.toString();
    if (!text.includes("の")) {
      return;
    }
    const tokens = await tokenize(text);
    const chains: Chain[] = [];
    let chain: Chain = { count: 0, reportIndex: undefined };
    // word_positionはコードポイント単位のため、表層形の長さを積算してUTF-16の位置を得る
    let index = 0;
    tokens.forEach((token, tokenIndex) => {
      if (isCountedParticle(token)) {
        chain.count += 1;
        if (chain.count === max + 1) {
          chain.reportIndex = index;
        }
      } else if (!isNounPhrasePart(token, tokens[tokenIndex - 1])) {
        chains.push(chain);
        chain = { count: 0, reportIndex: undefined };
      }
      index += token.surface_form.length;
    });
    chains.push(chain);
    for (const { count, reportIndex } of chains) {
      if (reportIndex === undefined) {
        continue;
      }
      const originalIndex = source.originalIndexFromIndex(reportIndex);
      if (originalIndex === undefined) {
        continue;
      }
      report(
        node,
        new RuleError(
          `助詞「の」が${count}回連続しています。「の」の連続は${max}回までにし、語を言い換えるか文を分けてください。`,
          { padding: locator.range([originalIndex, originalIndex + 1]) },
        ),
      );
    }
  };
  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    [Syntax.Paragraph](node) {
      return check(node);
    },
    [Syntax.Header](node) {
      return check(node);
    },
    [Syntax.TableCell](node) {
      return check(node);
    },
  };
};

export default rule;
