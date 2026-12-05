import type { TxtHeaderNode, TxtParagraphNode, TxtTableCellNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";

import { createBlockQuoteDepth, toMaskedStringSource, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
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

// U+FE0E付きはテキスト表示の指定のため対象外、肌の色の修飾子が続く文字は絵文字表示になるため対象
const emojiElement = String.raw`(?:\p{Emoji_Presentation}(?!\uFE0E)\uFE0F?|\p{Extended_Pictographic}\uFE0F|\p{Emoji_Modifier_Base}(?=\p{Emoji_Modifier}))\p{Emoji_Modifier}?`;
const keycap = String.raw`[0-9#*]\uFE0F?\u20E3`;
const flag = String.raw`\p{Regional_Indicator}{2}`;
// U+E0020〜U+E007Fは地域の旗（イングランド等）を表すタグ文字の列
const tagSequence = String.raw`(?:[\u{E0020}-\u{E007E}]+\u{E007F})?`;
// ZWJに続く要素はU+FE0Fを省いた表記でも1つのシーケンスに含める
const zwjSequence = String.raw`(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*`;
const emojiPattern = new RegExp(`${keycap}|${flag}|${emojiElement}${tagSequence}${zwjSequence}`, "gu");

// U+FE0Fの有無は入力環境で変わるため、allowsとの照合では取り除いて比較
const stripVariationSelector = (text: string): string => text.replaceAll("\uFE0F", "");

type SourceTargetNode = TxtHeaderNode | TxtParagraphNode | TxtTableCellNode;

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator } = context;
  const allows = new Set((options.allows ?? []).map(stripVariationSelector));
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const blockQuote = createBlockQuoteDepth();
  const check = (node: SourceTargetNode) => {
    if (skipBlockQuote && blockQuote.isInside()) {
      return;
    }
    const source = toMaskedStringSource(node);
    const text = source.toString();
    for (const emojiMatch of text.matchAll(emojiPattern)) {
      const emoji = emojiMatch[0];
      if (allows.has(stripVariationSelector(emoji))) {
        continue;
      }
      const start = emojiMatch.index;
      const originalStart = source.originalIndexFromIndex(start);
      const originalLast = source.originalIndexFromIndex(start + emoji.length - 1);
      if (originalStart === undefined || originalLast === undefined) {
        continue;
      }
      report(
        node,
        new RuleError(
          `絵文字「${emoji}」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。`,
          { padding: locator.range([originalStart, originalLast + 1]) },
        ),
      );
    }
  };
  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    [Syntax.Paragraph](node) {
      check(node);
    },
    [Syntax.Header](node) {
      check(node);
    },
    [Syntax.TableCell](node) {
      check(node);
    },
  };
};

export default rule;
