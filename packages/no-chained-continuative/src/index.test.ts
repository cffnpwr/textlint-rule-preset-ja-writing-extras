import { describe, expect, it } from "bun:test";

import type { TextlintRuleOptions } from "@textlint/types";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";

import rule from "./index.ts";

type ReportedMessage = { message: string; range: readonly [number, number]; };

const kernel = new TextlintKernel();

const lint = async (text: string, options?: TextlintRuleOptions): Promise<readonly ReportedMessage[]> => {
  const result = await kernel.lintText(text, {
    ext: ".md",
    filePath: "test.md",
    plugins: [{ pluginId: "markdown", plugin: markdown }],
    rules: [{ ruleId: "no-chained-continuative", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("no-chained-continuative", () => {
  it.each([
    { name: "1文の連用中止が1回であるとき指摘しない", text: "CLIはファイルを読み込み、形式を変換する。" },
    { name: "文が連用中止を含まないとき指摘しない", text: "CLIはファイルを読み込む。" },
    { name: "読点の前が形容詞の連用形であるとき指摘しない", text: "新しく作成し、保存する。\n速く、正しく、動く。" },
    { name: "読点の前がテ形であるとき指摘しない", text: "ファイルを読み込んで、変換して、保存する。" },
    { name: "読点の前が終止形であるとき指摘しない", text: "読み込みます、変換します、保存します。" },
    { name: "連用中止が2つの文に1回ずつあるとき指摘しない", text: "読み込み、変換する。検証し、保存する。" },
    { name: "連用中止が2回の文が引用の中にあるとき指摘しない", text: "> 読み込み、変換し、保存する。" },
    { name: "連用中止が2回の文がコードブロックの中にあるとき指摘しない", text: "```\n読み込み、変換し、保存する。\n```" },
    { name: "連用中止がインラインコードの中にあるとき指摘しない", text: "`読み込み、変換し、`を保存する。" },
    { name: "連用中止が2回の文が見出しであるとき指摘しない", text: "# 読み込み、変換し、保存する" },
    { name: "maxが2で1文の連用中止が2回であるとき指摘しない", options: { max: 2 }, text: "読み込み、変換し、保存する。" },
    { name: "maxが0で文が連用中止を含まないとき指摘しない", options: { max: 0 }, text: "読み込んで、保存する。" },
  ])("[positive] $name", async ({ text, options }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual([]);
  });

  it.each([
    {
      name: "1文の連用中止が2回のとき2回目の連用形の範囲を指摘する",
      text: "CLIはファイルを読み込み、形式を変換し、結果を保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [19, 20],
        },
      ],
    },
    {
      name: "1文の連用中止が3回のとき2回目の位置で1件だけ指摘する",
      text: "読み込み、変換し、検証し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が3回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [7, 8],
        },
      ],
    },
    {
      name: "「であり、」があるとき連用中止として数える",
      text: "これは設定であり、値を持ち、変更できる。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [11, 13],
        },
      ],
    },
    {
      name: "「せず、」があるとき連用中止として数える",
      text: "値を変更せず、確認もせず、終了する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [11, 12],
        },
      ],
    },
    {
      name: "受身の「され、」があるとき連用中止として数える",
      text: "表示され、保存され、終了する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [8, 9],
        },
      ],
    },
    {
      name: "連用中止が2回の文が2つあるとき文ごとに1件ずつ指摘する",
      text: "前置きです。読み込み、変換し、保存する。\n読み込み、検証し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [13, 14],
        },
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [28, 29],
        },
      ],
    },
    {
      name: "連用中止が2回の文が箇条書きの中にあるとき指摘する",
      text: "- 読み込み、変換し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [9, 10],
        },
      ],
    },
    {
      name: "2回目の連用中止が強調の中にあるときマークアップを含まない範囲を指摘する",
      text: "読み込み、**変換し**、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [9, 10],
        },
      ],
    },
    {
      name: "2回目の連用中止がリンクの表示テキストの中にあるとき指摘する",
      text: "読み込み、[変換し](https://example.com)、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [8, 9],
        },
      ],
    },
    {
      name: "連用中止がインラインコードに続くとき指摘する",
      text: "`foo`し、`bar`し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [12, 13],
        },
      ],
    },
    {
      name: "文の途中に改行があるとき改行をまたいで数える",
      text: "読み込み、\n変換し、\n保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [8, 9],
        },
      ],
    },
    {
      name: "改行がCRLFのときCRを含めた位置を指摘する",
      text: "読み込み、\r\n変換し、\r\n保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [9, 10],
        },
      ],
    },
    {
      name: "連用中止の前にサロゲートペアがあるときUTF-16単位の位置を指摘する",
      text: "😀を読み込み、変換し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [10, 11],
        },
      ],
    },
    {
      name: "maxが2で1文の連用中止が3回のとき3回目の位置を指摘する",
      options: { max: 2 },
      text: "読み込み、変換し、検証し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が3回使われています。2回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [11, 12],
        },
      ],
    },
    {
      name: "maxが0で1文の連用中止が1回のとき1回目の位置を指摘する",
      options: { max: 0 },
      text: "読み込み、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が1回使われています。0回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [0, 4],
        },
      ],
    },
    {
      name: "skipBlockQuoteがfalseで連用中止が2回の文が引用の中にあるとき指摘する",
      options: { skipBlockQuote: false },
      text: "> 読み込み、変換し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が2回使われています。1回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [9, 10],
        },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "オプションが未知のキーmaximumを含むときTypeErrorを投げる", options: { maximum: 1 } },
    { name: "maxが数値でないときTypeErrorを投げる", options: { max: "1" } },
    { name: "maxが負の値であるときTypeErrorを投げる", options: { max: -1 } },
    { name: "maxが小数であるときTypeErrorを投げる", options: { max: 1.5 } },
    { name: "skipBlockQuoteが真偽値でないときTypeErrorを投げる", options: { skipBlockQuote: "true" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
