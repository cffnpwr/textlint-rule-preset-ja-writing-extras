import { describe, expect, it } from "bun:test";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";
import { type } from "arktype";

import type { TextRange } from "./index.ts";

import { codePointAt, codePointBefore, createBlockQuoteDepth, createNodeDepth, findCornerBracketRanges, isJapanese, maskValue, toMaskedStringSource, validateOptions } from "./index.ts";

const kernel = new TextlintKernel();

const firstParagraph = async (text: string): Promise<unknown> => {
  let captured: unknown;
  await kernel.lintText(text, {
    ext: ".md",
    filePath: "t.md",
    plugins: [{ pluginId: "markdown", plugin: markdown }],
    rules: [{
      ruleId: "capture",
      rule: (context: { Syntax: { Paragraph: string; }; }) => ({
        [context.Syntax.Paragraph](node: unknown) {
          captured ??= node;
        },
      }),
    }],
  });
  return captured;
};

describe("validateOptions", () => {
  const schema = type({
    "+": "reject",
    "allows?": "string[]",
    "dashes?": { "+": "reject", "emDash?": "'always'" },
    "skipBlockQuote?": "boolean",
  });

  it.each([
    { name: "オプションが空のオブジェクトのとき例外を投げない", options: {} },
    { name: "オプションがスキーマに合うキーと値を持つオブジェクトのとき例外を投げない", options: { allows: ["x"], dashes: { emDash: "always" }, skipBlockQuote: true } },
  ])("[positive] $name", ({ options }) => {
    expect(() => validateOptions(schema, options)).not.toThrow();
  });

  it.each([
    { name: "オプションが不明なキーを持つオブジェクトのときTypeErrorを投げる", options: { allow: [] } },
    { name: "オプションがネストしたキーの値がスキーマに合わないオブジェクトのときTypeErrorを投げる", options: { dashes: { emDash: "sometimes" } } },
    { name: "オプションが文字列のときTypeErrorを投げる", options: "invalid" },
    { name: "オプションが数値のときTypeErrorを投げる", options: 42 },
  ])("[negative] $name", ({ options }) => {
    expect(() => validateOptions(schema, options)).toThrow(TypeError);
  });
});

describe("isJapanese", () => {
  it.each([
    { name: "入力がひらがなのときtrueを返す", char: "あ", want: true },
    { name: "入力がカタカナのときtrueを返す", char: "ア", want: true },
    { name: "入力が漢字のときtrueを返す", char: "漢", want: true },
    { name: "入力が長音符のときtrueを返す", char: "ー", want: true },
    { name: "入力が々のときtrueを返す", char: "々", want: true },
    { name: "入力がサロゲートペアの漢字（CJK統合漢字拡張B）のときtrueを返す", char: "\u{20000}", want: true },
    { name: "入力が英字のときfalseを返す", char: "a", want: false },
    { name: "入力が数字のときfalseを返す", char: "1", want: false },
    { name: "入力が記号のときfalseを返す", char: ".", want: false },
    { name: "入力がサロゲートペアの絵文字のときfalseを返す", char: "\u{1F600}", want: false },
    { name: "入力がundefinedのときfalseを返す", char: undefined, want: false },
  ])("[positive] $name", ({ char, want }) => {
    expect(isJapanese(char)).toBe(want);
  });
});

describe("codePointAt", () => {
  it.each([
    { name: "indexが先頭のBMP文字を指すときその1文字を返す", text: "あい", index: 0, want: "あ" },
    { name: "indexが2文字目のBMP文字を指すときその1文字を返す", text: "あい", index: 1, want: "い" },
    { name: "indexがサロゲートペアの先頭を指すときその1文字を返す", text: "あ\u{20000}い", index: 1, want: "\u{20000}" },
    { name: "indexが負の値のときundefinedを返す", text: "あ", index: -1, want: undefined },
    { name: "indexがテキストの長さと等しいときundefinedを返す", text: "あ", index: 1, want: undefined },
  ])("[positive] $name", ({ text, index, want }) => {
    expect(codePointAt(text, index)).toBe(want);
  });
});

describe("codePointBefore", () => {
  it.each([
    { name: "indexの直前が先頭のBMP文字のときその1文字を返す", text: "あい", index: 1, want: "あ" },
    { name: "indexの直前が末尾のBMP文字のときその1文字を返す", text: "あい", index: 2, want: "い" },
    { name: "indexの直前がサロゲートペアの末尾のときその1文字を返す", text: "あ\u{20000}い", index: 3, want: "\u{20000}" },
    { name: "indexの直前が上位サロゲートを伴わない下位サロゲートのとき下位サロゲートだけを返す", text: "a\uDC00", index: 2, want: "\uDC00" },
    { name: "indexが0のときundefinedを返す", text: "あ", index: 0, want: undefined },
    { name: "indexが負の値のときundefinedを返す", text: "あ", index: -1, want: undefined },
  ])("[positive] $name", ({ text, index, want }) => {
    expect(codePointBefore(text, index)).toBe(want);
  });
});

describe("createNodeDepth", () => {
  it.each([
    { name: "enterもexitも呼んでいないときisInsideがfalseを返す", calls: [], want: false },
    { name: "enterを1回呼んだときisInsideがtrueを返す", calls: ["enter"], want: true },
    { name: "enterを2回呼んだときisInsideがtrueを返す", calls: ["enter", "enter"], want: true },
    { name: "enterを2回・exitを1回呼んだときisInsideがtrueを返す", calls: ["enter", "enter", "exit"], want: true },
    { name: "enterを2回・exitを2回呼んだときisInsideがfalseを返す", calls: ["enter", "enter", "exit", "exit"], want: false },
  ])("[positive] $name", ({ calls, want }) => {
    const depth = createNodeDepth();

    for (const call of calls) {
      depth[call]();
    }

    expect(depth.isInside()).toBe(want);
  });
});

describe("createBlockQuoteDepth", () => {
  it.each([
    { name: "enterもexitも呼んでいないときisInsideがfalseを返す", calls: [], want: false },
    { name: "enterを1回呼んだときisInsideがtrueを返す", calls: ["enter"], want: true },
    { name: "enterを1回・exitを1回呼んだときisInsideがfalseを返す", calls: ["enter", "exit"], want: false },
  ])("[positive] $name", ({ calls, want }) => {
    const depth = createBlockQuoteDepth();

    for (const call of calls) {
      depth[call]();
    }

    expect(depth.isInside()).toBe(want);
  });
});

describe("maskValue", () => {
  it.each([
    { name: "長さが3のとき「x」3文字を返す", length: 3, want: "xxx" },
    { name: "長さが0のとき「x」1文字を返す", length: 0, want: "x" },
  ])("[positive] $name", ({ length, want }) => {
    expect(maskValue(length)).toBe(want);
  });
});

describe("toMaskedStringSource", () => {
  it("[positive] 段落がインラインコードを含むときコードを同じ長さの「x」に置き換える", async () => {
    const paragraph = await firstParagraph("あ`code`い");

    const source = toMaskedStringSource(paragraph);

    expect(source.toString()).toBe("あxxxxい");
  });

  it("[positive] extraMaskが置換後のノードを返すときそのノードの値に置き換える", async () => {
    const paragraph = await firstParagraph("あ`code`い");
    const maskLeadingStr = (node: { type: string; [key: string]: unknown; }) => (node.type === "Str" && node.value === "あ"
      ? { ...node, value: "x" }
      : undefined);

    const source = toMaskedStringSource(paragraph, maskLeadingStr);

    expect(source.toString()).toBe("xxxxxい");
  });
});

describe("findCornerBracketRanges", () => {
  it.each<{ name: string; text: string; want: TextRange[]; }>([
    { name: "対が1つのときその内側の範囲を返す", text: "a「bc」d", want: [{ start: 2, end: 4 }] },
    { name: "対が2つのときそれぞれの内側の範囲を返す", text: "「a」b「cd」", want: [{ start: 1, end: 2 }, { start: 5, end: 7 }] },
    { name: "対が入れ子のとき最も外側の対の内側の範囲だけを返す", text: "「外「内」外」", want: [{ start: 1, end: 6 }] },
    { name: "括弧がないとき空の配列を返す", text: "括弧なし", want: [] },
    { name: "開き括弧だけのとき空の配列を返す", text: "「abc", want: [] },
    { name: "入れ子の外側の閉じ括弧がないとき内側の対の範囲だけを返す", text: "「a「b」c", want: [{ start: 3, end: 4 }] },
    { name: "閉じ括弧のない開き括弧の後ろに対が2つあるときそれぞれの内側の範囲を返す", text: "「a「b」c「d」", want: [{ start: 3, end: 4 }, { start: 7, end: 8 }] },
    { name: "開き括弧のない閉じ括弧が対の前にあるとき対の内側の範囲だけを返す", text: "a」b「c」", want: [{ start: 4, end: 5 }] },
    { name: "対の内側が空のとき空の配列を返す", text: "a「」b", want: [] },
    { name: "括弧が『』と（）だけのとき空の配列を返す", text: "『a』（b）", want: [] },
    { name: "サロゲートペアを含むときUTF-16コードユニット単位の範囲を返す", text: "\u{1F600}「\u{1F600}a」\u{1F600}", want: [{ start: 3, end: 6 }] },
  ])("[positive] $name", ({ text, want }) => {
    expect(findCornerBracketRanges(text)).toEqual(want);
  });
});
