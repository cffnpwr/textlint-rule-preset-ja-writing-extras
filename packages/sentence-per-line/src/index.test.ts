import { describe, expect, it } from "bun:test";

import type { AnyTxtNode } from "@textlint/ast-node-types";
import type { TextlintKernelOptions } from "@textlint/kernel";
import type { TextlintRuleOptions } from "@textlint/types";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";

import rule from "./index.ts";

const message = "1行に複数の文が含まれています。文ごとに改行してください。";

type NodeCounts = { list: number; listItem: number; paragraph: number; };

const kernel = new TextlintKernel();

const kernelOptionsOf = (options?: TextlintRuleOptions): TextlintKernelOptions => ({
  ext: ".md",
  filePath: "test.md",
  plugins: [{ pluginId: "markdown", plugin: markdown }],
  rules: [{ ruleId: "sentence-per-line", rule, options }],
});

const lint = async (text: string, options?: TextlintRuleOptions): Promise<readonly { message: string; range: readonly [number, number]; }[]> => {
  const result = await kernel.lintText(text, kernelOptionsOf(options));
  return result.messages.map(({ message: reported, range }) => ({ message: reported, range }));
};

const fix = async (text: string, options?: TextlintRuleOptions): Promise<string> => {
  const result = await kernel.fixText(text, kernelOptionsOf(options));
  return result.output;
};

const countNodeType = (node: AnyTxtNode, type: string): number => {
  const self = node.type === type ? 1 : 0;
  if (!("children" in node) || !Array.isArray(node.children)) {
    return self;
  }
  return node.children.reduce(
    (sum: number, child) => sum + countNodeType(child as AnyTxtNode, type),
    self,
  );
};

const countNodes = async (text: string): Promise<NodeCounts | undefined> => {
  let counts: NodeCounts | undefined;
  await kernel.lintText(text, {
    ext: ".md",
    filePath: "test.md",
    plugins: [{ pluginId: "markdown", plugin: markdown }],
    rules: [{
      ruleId: "count-nodes",
      rule: (context) => ({
        [context.Syntax.Document](node) {
          counts = {
            list: countNodeType(node, "List"),
            listItem: countNodeType(node, "ListItem"),
            paragraph: countNodeType(node, "Paragraph"),
          };
        },
      }),
    }],
  });
  return counts;
};

describe("sentence-per-line", () => {
  it.each([
    {
      name: "段落が1文だけのとき指摘しない",
      text: "一文だけの段落です。",
      want: [],
    },
    {
      name: "文ごとに改行した段落のとき指摘しない",
      text: "一文目です。\n二文目です。",
      want: [],
    },
    {
      name: "1つの文を読点の直後で改行したとき指摘しない",
      text: "読点の後で、\n折り返した一文です。",
      want: [],
    },
    {
      name: "句点がインラインコード内にあるとき指摘しない",
      text: "`一。二。` のようなコードは対象外です。",
      want: [],
    },
    {
      name: "見出しの1行に2文あるとき指摘しない",
      text: "# 見出しです。見出しは対象外です。",
      want: [],
    },
    {
      name: "引用の1行に2文あるとき指摘しない",
      text: "> 引用です。引用は対象外です。",
      want: [],
    },
    {
      name: "リスト項目が1文ずつのとき指摘しない",
      text: "- 項目です。\n- 次の項目です。",
      want: [],
    },
    {
      name: "リスト項目の1行に2文あるとき指摘しない",
      text: "- 項目です。二文目です。",
      want: [],
    },
    {
      name: "文ごとにCRLFで改行した段落のとき指摘しない",
      text: "一文目です。\r\n二文目です。",
      want: [],
    },
    {
      name: "1行に2文あるとき2文目を指摘する",
      text: "一文目です。二文目です。",
      want: [{ message, range: [6, 12] }],
    },
    {
      name: "1行に3文あるとき2文目と3文目を指摘する",
      text: "一文目です。二文目です。三文目です。",
      want: [
        { message, range: [6, 12] },
        { message, range: [12, 18] },
      ],
    },
    {
      name: "改行をまたぐ文の終わりと同じ行で次の文が始まるとき次の文を指摘する",
      text: "一文目、\n続きです。二文目です。",
      want: [{ message, range: [10, 16] }],
    },
    {
      name: "CRLFで改行した段落の1行目に2文あるとき2文目を指摘する",
      text: "一文目です。二文目です。\r\n三文目です。",
      want: [{ message, range: [6, 12] }],
    },
    {
      name: "skipBlockQuoteがfalseで引用の1つの文を読点の直後で改行したとき指摘しない",
      options: { skipBlockQuote: false },
      text: "> 引用でも、\n> 行を分けていれば問題ありません。",
      want: [],
    },
    {
      name: "skipBlockQuoteがfalseで引用の1行に2文あるとき2文目を指摘する",
      options: { skipBlockQuote: false },
      text: "> 引用です。二文目です。",
      want: [{ message, range: [7, 13] }],
    },
    {
      name: "skipListItemがtrueでリスト項目の1行に2文あるとき指摘しない",
      options: { skipListItem: true },
      text: "- 項目です。二文目です。",
      want: [],
    },
    {
      name: "skipListItemがtrueでネストしたリスト項目の1行に2文あるとき指摘しない",
      options: { skipListItem: true },
      text: "- 親です。\n  - 子です。二文目です。",
      want: [],
    },
    {
      name: "skipListItemがtrueで順序付きリスト項目の1行に2文あるとき指摘しない",
      options: { skipListItem: true },
      text: "1. 項目です。二文目です。",
      want: [],
    },
    {
      name: "skipListItemがtrueでリスト項目内の引用の1行に2文あるとき指摘しない",
      options: { skipListItem: true },
      text: "- 項目です。\n\n  > 引用です。二文目です。",
      want: [],
    },
    {
      name: "skipListItemがtrue・skipBlockQuoteがfalseでリスト項目内の引用の1行に2文あるとき指摘しない",
      options: { skipListItem: true, skipBlockQuote: false },
      text: "- 項目です。\n\n  > 引用です。二文目です。",
      want: [],
    },
    {
      name: "skipListItemがtrueでリストの後ろの段落の1行に2文あるとき2文目を指摘する",
      options: { skipListItem: true },
      text: "- 項目です。\n\n段落です。二文目です。",
      want: [{ message, range: [14, 20] }],
    },
    {
      name: "skipListItemがtrue・skipBlockQuoteがfalseでリストの外の引用の1行に2文あるとき2文目を指摘する",
      options: { skipListItem: true, skipBlockQuote: false },
      text: "> 引用です。二文目です。",
      want: [{ message, range: [7, 13] }],
    },
    {
      name: "skipListItemがfalseでリスト項目が1文ずつのとき指摘しない",
      options: { skipListItem: false },
      text: "- 項目です。\n- 次の項目です。",
      want: [],
    },
    {
      name: "skipListItemがfalseでリスト項目の1行に2文あるとき2文目を指摘する",
      options: { skipListItem: false },
      text: "- 項目です。二文目です。",
      want: [{ message, range: [7, 13] }],
    },
    {
      name: "skipListItemがfalseでネストしたリスト項目の1行に2文あるとき2文目を指摘する",
      options: { skipListItem: false },
      text: "- 親です。\n  - 子です。二文目です。",
      want: [{ message, range: [15, 21] }],
    },
    {
      name: "skipListItemがfalseでリスト項目内の引用の1行に2文あるとき指摘しない",
      options: { skipListItem: false },
      text: "- 項目です。\n\n  > 引用です。二文目です。",
      want: [],
    },
    {
      name: "skipListItemとskipBlockQuoteがfalseでリスト項目内の引用の1行に2文あるとき2文目を指摘する",
      options: { skipListItem: false, skipBlockQuote: false },
      text: "- 項目です。\n\n  > 引用です。二文目です。",
      want: [{ message, range: [18, 24] }],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const findings = await lint(text, options);

    expect(findings).toEqual(want);
  });

  it.each([
    {
      name: "1行に2文あるとき文の間に改行を入れる",
      text: "一文目です。二文目です。",
      want: "一文目です。\n二文目です。",
    },
    {
      name: "1行に3文あるときそれぞれの文の間に改行を入れる",
      text: "一文目です。二文目です。三文目です。",
      want: "一文目です。\n二文目です。\n三文目です。",
    },
    {
      name: "文の間に半角スペースがあるときスペースを改行に置き換える",
      text: "一文目です。 二文目です。",
      want: "一文目です。\n二文目です。",
    },
    {
      name: "リスト項目の1行に2文あるときテキストを変更しない",
      text: "- 項目です。二文目です。",
      want: "- 項目です。二文目です。",
    },
    {
      name: "文ごとに改行した段落のときテキストを変更しない",
      text: "一文目です。\n二文目です。",
      want: "一文目です。\n二文目です。",
    },
    {
      name: "引用の1行に2文あるときテキストを変更しない",
      text: "> 引用です。二文目です。",
      want: "> 引用です。二文目です。",
    },
    {
      name: "skipListItemがfalseでリスト項目の1行に2文あるとき2文目をリストの記号の幅だけ字下げした次の行へ移す",
      options: { skipListItem: false },
      text: "- 項目です。二文目です。",
      want: "- 項目です。\n  二文目です。",
    },
  ])("[positive] 自動修正で$name", async ({ text, options, want }) => {
    const output = await fix(text, options);

    expect(output).toBe(want);
  });

  it("[positive] 自動修正後のテキストを検査したとき指摘しない", async () => {
    const output = await fix("一文目です。二文目です。三文目です。");

    const findings = await lint(output);

    expect(findings).toEqual([]);
  });

  it("[positive] skipListItemがfalseでリスト項目の1行に2文あるテキストを自動修正したときリスト・リスト項目・段落が1つずつのままになる", async () => {
    const output = await fix("- 項目です。二文目です。", { skipListItem: false });

    const counts = await countNodes(output);

    expect(counts).toEqual({ list: 1, listItem: 1, paragraph: 1 });
  });

  it.each([
    { name: "オプションの不明なキーskipBlockquoteがあるときTypeErrorで失敗する", options: { skipBlockquote: true } },
    { name: "オプションのskipBlockQuoteが真偽値でないときTypeErrorで失敗する", options: { skipBlockQuote: "true" } },
    { name: "オプションのskipListItemが真偽値でないときTypeErrorで失敗する", options: { skipListItem: "true" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("一文だけの段落です。", options)).rejects.toThrow(TypeError);
  });
});
