import type { TxtHeaderNode, TxtParagraphNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";
import type { KuromojiToken } from "kuromojin";

import { createBlockQuoteDepth, createNodeDepth, toMaskedStringSource, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
import { type } from "arktype";
import { tokenize } from "kuromojin";
import { SentenceSplitterSyntax, splitAST } from "sentence-splitter";

const optionsSchema = type({
  "+": "reject",
  "preferInBody?": "'polite' | 'plain'",
  "preferInList?": "'polite' | 'plain'",
  "preferInHeader?": "'polite' | 'plain'",
  "skipBlockQuote?": "boolean",
  "severity?": "unknown",
});

type Style = "polite" | "plain";

export type Options = {
  preferInBody?: Style;
  preferInList?: Style;
  preferInHeader?: Style;
  skipBlockQuote?: boolean;
};

// optionsSchema（実行時バリデータ）と公開型Optionsの同期をコンパイル時に保証する型
type Expect<T extends true> = T;
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _AssertOptions = Expect<Equals<Options, Omit<typeof optionsSchema.infer, "severity">>>;

type Kind = "body" | "list" | "header";

const kinds: readonly Kind[] = ["body", "list", "header"];
const kindLabels: Record<Kind, string> = { body: "本文", list: "箇条書き", header: "見出し" };
const styleLabels: Record<Style, string> = { polite: "敬体", plain: "常体" };
const styleExamples: Record<Style, string> = { polite: "です・ます", plain: "だ・である" };
const oppositeStyle: Record<Style, Style> = { polite: "plain", plain: "polite" };

type Target = { kind: Kind; node: TxtParagraphNode | TxtHeaderNode; };
type Finding = Target & { style: Style; start: number; end: number; };

// sentence-splitter 5.1.0はtextlint 15系と異なる型定義（@textlint/ast-node-types@13）を要求し構造は互換のため、境界に限りアサーションで変換
const splitSentences = (node: TxtParagraphNode | TxtHeaderNode) => splitAST(node as unknown as Parameters<typeof splitAST>[0])
  .children
  .filter((child) => child.type === SentenceSplitterSyntax.Sentence);

const ignorableCharPattern = /[\s\p{P}\p{S}]/u;
const closingToOpeningParenthesis = new Map([["）", "（"], [")", "("]]);
// 引用・語句の提示で終わる文として判定から外す閉じ括弧
const closingQuotes = new Set(["」", "』"]);

// closeIndexの閉じ括弧に対応する開き括弧の位置
const findOpeningParenthesis = (text: string, start: number, closeIndex: number, opening: string): number | undefined => {
  const closing = text[closeIndex];
  let depth = 0;
  for (let i = closeIndex; i >= start; i -= 1) {
    if (text[i] === closing) {
      depth += 1;
    } else if (text[i] === opening) {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }
  return undefined;
};

// 文末の記号と括弧書きの補足を取り除いた、文体を判定する範囲（判定しない文ではundefined）
const findJudgedRange = (text: string): { start: number; end: number; } | undefined => {
  let start = 0;
  let end = text.length;
  while (end > start) {
    const last = text[end - 1] ?? "";
    if (closingQuotes.has(last)) {
      return undefined;
    }
    const opening = closingToOpeningParenthesis.get(last);
    if (opening === undefined) {
      if (!ignorableCharPattern.test(last)) {
        return { start, end };
      }
      end -= 1;
      continue;
    }
    const openIndex = findOpeningParenthesis(text, start, end - 1, opening);
    if (openIndex === undefined) {
      end -= 1;
    } else if (text.slice(start, openIndex).trim().length === 0) {
      // 文の全体が括弧で囲まれている場合は括弧の中を判定
      start = openIndex + 1;
      end -= 1;
    } else {
      // 敬体の文に常体の補足を括弧書きで添える書き方を混在としないため、括弧書きを判定から除外
      end = openIndex;
    }
  }
  return undefined;
};

const predicatePartsOfSpeech = new Set(["動詞", "形容詞", "助動詞"]);
const sentenceFinalParticleDetails = new Set(["終助詞", "副助詞／並立助詞／終助詞"]);
const politeAuxiliaries = new Set(["です", "ます"]);
// 「でした」「ましょう」「ません」のように「です」「ます」の後ろに続く助動詞
const auxiliariesAfterPolite = new Set(["た", "う", "ん"]);
const politeRequestVerbs = new Set(["くださる", "下さる"]);

const isPoliteAuxiliary = (token: KuromojiToken | undefined): boolean => token?.pos === "助動詞" && politeAuxiliaries.has(token.basic_form);

// 文末のトークン列から判定した文体（体言止め等の判定しない文ではundefined）
const classify = (tokens: readonly KuromojiToken[]): { style: Style; token: KuromojiToken; trailingLength: number; } | undefined => {
  let index = tokens.length - 1;
  let trailingLength = 0;
  // 「使いますか」「便利ですね」のような文末の終助詞より前の述語で判定
  while (index >= 0 && tokens[index]?.pos === "助詞" && sentenceFinalParticleDetails.has(tokens[index]?.pos_detail_1 ?? "")) {
    trailingLength += tokens[index]?.surface_form.length ?? 0;
    index -= 1;
  }
  const token = tokens[index];
  if (token === undefined || !predicatePartsOfSpeech.has(token.pos)) {
    return undefined;
  }
  const previous = tokens[index - 1];
  const isPolite = isPoliteAuxiliary(token)
    || (token.pos === "助動詞" && auxiliariesAfterPolite.has(token.basic_form) && isPoliteAuxiliary(previous))
    || (token.pos === "動詞" && politeRequestVerbs.has(token.basic_form) && token.conjugated_form.startsWith("命令"));
  if (isPolite) {
    return { style: "polite", token, trailingLength };
  }
  // 連用形・体言接続・文語基本形（「読み込み」「べき」「なし」）は体言止めと同じ扱いのため判定の対象外
  if (token.conjugated_form === "基本形" || token.conjugated_form.startsWith("命令")) {
    return { style: "plain", token, trailingLength };
  }
  return undefined;
};

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator, getSource } = context;
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const preferred: Record<Kind, Style | undefined> = {
    body: options.preferInBody,
    list: options.preferInList,
    header: options.preferInHeader,
  };
  const blockQuote = createBlockQuoteDepth();
  const listItem = createNodeDepth();
  const table = createNodeDepth();
  const targets: Target[] = [];

  const findInNode = async ({ kind, node }: Target): Promise<Finding[]> => {
    const base = node.range[0];
    const nodeSource = getSource(node);
    const findings: Finding[] = [];
    for (const sentence of splitSentences(node)) {
      const source = toMaskedStringSource(sentence);
      const text = source.toString();
      const range = findJudgedRange(text);
      if (range === undefined) {
        continue;
      }
      const classified = classify(await tokenize(text.slice(range.start, range.end)));
      if (classified === undefined) {
        continue;
      }
      const surface = classified.token.surface_form;
      // kuromojiのword_positionはサロゲートペアを1文字と数えるため、末尾からの長さで位置を算出
      const tokenEnd = range.end - classified.trailingLength;
      const mappedStart = source.originalIndexFromIndex(tokenEnd - surface.length);
      const mappedLastChar = source.originalIndexFromIndex(tokenEnd - 1);
      if (text.slice(tokenEnd - surface.length, tokenEnd) !== surface || mappedStart === undefined || mappedLastChar === undefined) {
        continue;
      }
      const sentenceOffset = sentence.range[0] - base;
      // 継続行の字下げ・引用記号がある要素ではStringSourceの位置がその分だけ前へずれるため、元のテキストを後方へ検索して確定
      const found = nodeSource.indexOf(surface, sentenceOffset + mappedStart);
      // トークンの途中にマークアップが挟まる場合は検索で見つからないため、StringSourceの位置を使用
      const [start, end] = found === -1
        ? [sentenceOffset + mappedStart, sentenceOffset + mappedLastChar + 1]
        : [found, found + surface.length];
      findings.push({ kind, node, style: classified.style, start, end });
    }
    return findings;
  };

  const reportKind = (kind: Kind, findings: readonly Finding[]): void => {
    const label = kindLabels[kind];
    const politeCount = findings.filter((finding) => finding.style === "polite").length;
    const plainCount = findings.length - politeCount;
    const prefer = preferred[kind];
    if (prefer === undefined && (politeCount === 0 || plainCount === 0)) {
      return;
    }
    // 同数の場合は常体の文を報告
    const expected = prefer ?? (politeCount >= plainCount ? "polite" : "plain");
    const actual = oppositeStyle[expected];
    const instruction = `文末を${styleLabels[expected]}（${styleExamples[expected]}）に書き換えてください。`;
    let message = `${label}に敬体と常体が混在しています。この文は${styleLabels[actual]}ですが、${label}では${styleLabels[expected]}の文のほうが多く使われています。${instruction}`;
    if (prefer !== undefined) {
      message = `${label}の文体は${styleLabels[expected]}に指定されていますが、この文は${styleLabels[actual]}です。${instruction}`;
    } else if (politeCount === plainCount) {
      message = `${label}に敬体と常体が混在しています。敬体の文と常体の文が同数のため、常体の文を報告します。${instruction}`;
    }
    for (const finding of findings) {
      if (finding.style === actual) {
        report(finding.node, new RuleError(message, { padding: locator.range([finding.start, finding.end]) }));
      }
    }
  };

  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    [Syntax.ListItem]: listItem.enter,
    [Syntax.ListItemExit]: listItem.exit,
    [Syntax.Table]: table.enter,
    [Syntax.TableExit]: table.exit,
    [Syntax.Paragraph](node) {
      if ((skipBlockQuote && blockQuote.isInside()) || table.isInside()) {
        return;
      }
      targets.push({ kind: listItem.isInside() ? "list" : "body", node });
    },
    [Syntax.Header](node) {
      if (skipBlockQuote && blockQuote.isInside()) {
        return;
      }
      targets.push({ kind: "header", node });
    },
    // 文体の多数派は文書全体を数えないと決まらないため、文書の走査が終わった時点で判定
    async [Syntax.DocumentExit]() {
      const findings = (await Promise.all(targets.map(findInNode))).flat();
      for (const kind of kinds) {
        reportKind(kind, findings.filter((finding) => finding.kind === kind));
      }
    },
  };
};

export default rule;
