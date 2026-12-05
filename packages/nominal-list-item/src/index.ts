import type { AnyTxtNode, TxtParagraphNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";

import { createBlockQuoteDepth, toMaskedStringSource, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
import { type } from "arktype";
import { tokenize } from "kuromojin";

const optionsSchema = type({
  "+": "reject",
  "skipBlockQuote?": "boolean",
  "severity?": "unknown",
});

export type Options = {
  skipBlockQuote?: boolean;
};

// optionsSchema（実行時バリデータ）と公開型Optionsの同期をコンパイル時に保証する型
type Expect<T extends true> = T;
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _AssertOptions = Expect<Equals<Options, Omit<typeof optionsSchema.infer, "severity">>>;

// 項目の末尾から取り除く空白・約物・記号（句点・閉じ括弧・コロン等）
const trailingSymbolPattern = /[\s\p{P}\p{S}]+$/u;
const symbolOnlyPattern = /^[\s\p{P}\p{S}]*$/u;

// 項目の末尾にあれば体言として扱うインライン要素
const nominalInlineTypes = new Set(["Code", "Link", "LinkReference", "Image", "ImageReference", "Html"]);

const predicatePartsOfSpeech = new Set(["動詞", "形容詞", "助動詞"]);

// 記号だけのStrを除いた末尾の子孫がコード・リンク・画像かの判定
const endsWithNominalInline = (node: AnyTxtNode): boolean => {
  if (!("children" in node)) {
    return false;
  }
  const last = node.children.findLast((child) => !(child.type === "Str" && symbolOnlyPattern.test(child.value)));
  if (last === undefined) {
    return false;
  }
  return nominalInlineTypes.has(last.type) || endsWithNominalInline(last);
};

// 体言として扱う活用形。連用形の動詞は名詞化した語（「読み込み」）と解析結果で区別できず、文語基本形の形容詞は名詞として使う「なし」
const isNominalConjugation = (partOfSpeech: string, conjugatedForm: string): boolean => (partOfSpeech === "動詞" && conjugatedForm === "連用形")
  || (partOfSpeech === "形容詞" && conjugatedForm === "文語基本形");

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator, getSource } = context;
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const blockQuote = createBlockQuoteDepth();

  const checkParagraph = async (paragraph: TxtParagraphNode): Promise<void> => {
    if (endsWithNominalInline(paragraph)) {
      return;
    }
    const source = toMaskedStringSource(paragraph);
    const text = source.toString().replace(trailingSymbolPattern, "");
    if (text.length === 0) {
      return;
    }
    const last = (await tokenize(text)).at(-1);
    if (last === undefined || !predicatePartsOfSpeech.has(last.pos) || isNominalConjugation(last.pos, last.conjugated_form)) {
      return;
    }
    const surface = last.surface_form;
    // kuromojiのword_positionはサロゲートペアを1文字と数えるため、末尾からの長さで位置を算出
    const mappedStart = source.originalIndexFromIndex(text.length - surface.length);
    const mappedLastChar = source.originalIndexFromIndex(text.length - 1);
    if (!text.endsWith(surface) || mappedStart === undefined || mappedLastChar === undefined) {
      return;
    }
    // 継続行の字下げがある段落ではStringSourceの位置が字下げの分だけ前へずれるため、元のテキストを後方へ検索して確定
    const found = getSource(paragraph).indexOf(surface, mappedStart);
    // トークンの途中にマークアップが挟まる場合は検索で見つからないため、StringSourceの位置を使用
    const [start, end] = found === -1 ? [mappedStart, mappedLastChar + 1] : [found, found + surface.length];
    report(
      paragraph,
      new RuleError(
        `箇条書きの項目が${last.pos}「${surface}」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。`,
        { padding: locator.range([start, end]) },
      ),
    );
  };

  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    async [Syntax.ListItem](node) {
      if (skipBlockQuote && blockQuote.isInside()) {
        return;
      }
      const paragraph = node.children.find((child) => child.type === Syntax.Paragraph);
      if (paragraph === undefined) {
        return;
      }
      await checkParagraph(paragraph);
    },
  };
};

export default rule;
