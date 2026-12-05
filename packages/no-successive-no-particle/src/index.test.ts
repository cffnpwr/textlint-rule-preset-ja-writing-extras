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
    rules: [{ ruleId: "no-successive-no-particle", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("no-successive-no-particle", () => {
  it.each([
    { name: "文が「の」を含まないとき指摘しない", text: "設定を確認する。" },
    { name: "「の」が2回連続するとき指摘しない", text: "リポジトリの設定の変更を確認する。" },
    { name: "「の」の間に動詞・ほかの助詞があるとき連続として数えず指摘しない", text: "設定の値を読むのは起動時の処理の役割である。" },
    { name: "「の」の間に読点があるとき連続として数えず指摘しない", text: "設定の値、型の名前の一覧を示す。" },
    { name: "「の」の間に並立助詞があるとき連続として数えず指摘しない", text: "設定の値や型の名前の一覧を示す。" },
    { name: "「の」の間に句点があるとき連続として数えず指摘しない", text: "これは設定の値。型の名前の一覧。" },
    { name: "3つ目の「の」が準体助詞であるとき指摘しない", text: "設定の値の読むのを待つ。" },
    { name: "「の」が「のみ」の一部であるとき数えず指摘しない", text: "設定のみの変更の履歴を確認する。" },
    { name: "「の」が「ので」「のに」の一部であるとき数えず指摘しない", text: "設定の値の変更なので確認する。型の名前の変更なのに確認しない。" },
    { name: "「の」がインラインコードの中にあるとき数えず指摘しない", text: "`AのBのC`の値の型を示す。" },
    { name: "「の」が3回連続する文がコードブロックの中にあるとき指摘しない", text: "```\nリポジトリの設定の変更の履歴\n```" },
    { name: "「の」が3回連続する文が引用の中にあるとき指摘しない", text: "> リポジトリの設定の変更の履歴を確認する。" },
    { name: "「の」が表の別のセルに分かれているとき連続として数えず指摘しない", text: "| 設定の値 | 型の名前の例 |\n| --- | --- |\n| 型の値 | 名前の例の値 |" },
    { name: "maxが3で「の」が3回連続するとき指摘しない", options: { max: 3 }, text: "リポジトリの設定の変更の履歴を確認する。" },
    { name: "maxが1で「の」が1回だけのとき指摘しない", options: { max: 1 }, text: "設定の値を確認する。" },
  ])("[positive] $name", async ({ text, options }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual([]);
  });

  it.each([
    {
      name: "「の」が3回連続するとき3つ目の「の」を指摘する",
      text: "リポジトリの設定の変更の履歴を確認する。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [11, 12],
        },
      ],
    },
    {
      name: "「の」が5回連続するとき3つ目の「の」で1件だけ指摘する",
      text: "机の上の本の表紙のデザインの色を見る。",
      want: [
        {
          message: "助詞「の」が5回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [5, 6],
        },
      ],
    },
    {
      name: "1つの段落に3回の連続と4回の連続があるときそれぞれを指摘する",
      text: "関数の引数の型の名前と変数の型の名前の一覧の順を示す。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [7, 8],
        },
        {
          message: "助詞「の」が4回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [18, 19],
        },
      ],
    },
    {
      name: "「の」の間に数・接尾の名詞・接頭詞があるとき連続として数えて指摘する",
      text: "第1章の3つの新機能の説明を読む。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [10, 11],
        },
      ],
    },
    {
      name: "「の」の間に括弧があるとき連続として数えて指摘する",
      text: "設定（config）の「値」の型の説明を読む。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [16, 17],
        },
      ],
    },
    {
      name: "「の」の間に段落内の改行があるとき連続として数えて指摘する",
      text: "設定の値の\n型の説明を読む。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [7, 8],
        },
      ],
    },
    {
      name: "連続する「の」の前にCRLFの改行があるときCRを含めた位置を指摘する",
      text: "一行目です。\r\n設定の値の型の説明を読む。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [14, 15],
        },
      ],
    },
    {
      name: "3つ目の「の」が用言の前の格助詞であるとき連続として数えて指摘する",
      text: "部署の担当の田中の書いた文書を読む。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [8, 9],
        },
      ],
    },
    {
      name: "「の」の前の名詞がインラインコードであるとき連続として数えて指摘する",
      text: "`config`の値の型の名前を示す。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [12, 13],
        },
      ],
    },
    {
      name: "「の」の前の名詞が強調であるときマークアップを含めた位置を指摘する",
      text: "**設定**の値の型の名前を示す。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [10, 11],
        },
      ],
    },
    {
      name: "「の」が3回連続する句が見出しにあるとき指摘する",
      text: "## 設定の値の型の一覧",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [9, 10],
        },
      ],
    },
    {
      name: "「の」が3回連続する句が箇条書きにあるとき指摘する",
      text: "- 設定の値の型の名前",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [8, 9],
        },
      ],
    },
    {
      name: "「の」が3回連続する句がテーブルセルにあるとき指摘する",
      text: "| 項目 |\n| --- |\n| 設定の値の型の名前 |",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [23, 24],
        },
      ],
    },
    {
      name: "連続する「の」の前にサロゲートペアがあるときUTF-16単位の位置を指摘する",
      text: "𠮟責の理由の説明の文を読む。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [9, 10],
        },
      ],
    },
    {
      name: "「の」の間に辞書にないサロゲートペアの漢字があるとき連続として数えて指摘する",
      text: "理由の𠮟責の説明の文を読む。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [9, 10],
        },
      ],
    },
    {
      name: "maxが3で「の」が4回連続するとき4つ目の「の」を指摘する",
      options: { max: 3 },
      text: "机の上の本の表紙の色を見る。",
      want: [
        {
          message: "助詞「の」が4回連続しています。「の」の連続は3回までにし、語を言い換えるか文を分けてください。",
          range: [8, 9],
        },
      ],
    },
    {
      name: "maxが1で「の」が2回連続するとき2つ目の「の」を指摘する",
      options: { max: 1 },
      text: "設定の値の型を確認する。",
      want: [
        {
          message: "助詞「の」が2回連続しています。「の」の連続は1回までにし、語を言い換えるか文を分けてください。",
          range: [4, 5],
        },
      ],
    },
    {
      name: "skipBlockQuoteがfalseで「の」が3回連続する文が引用の中にあるとき指摘する",
      options: { skipBlockQuote: false },
      text: "> 設定の値の型の名前を示す。",
      want: [
        {
          message: "助詞「の」が3回連続しています。「の」の連続は2回までにし、語を言い換えるか文を分けてください。",
          range: [8, 9],
        },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "オプションが未知のキーmaximumを含むときTypeErrorを投げる", options: { maximum: 2 } },
    { name: "maxが数値でないときTypeErrorを投げる", options: { max: "2" } },
    { name: "maxが0であるときTypeErrorを投げる", options: { max: 0 } },
    { name: "maxが小数であるときTypeErrorを投げる", options: { max: 1.5 } },
    { name: "skipBlockQuoteが真偽値でないときTypeErrorを投げる", options: { skipBlockQuote: "yes" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
