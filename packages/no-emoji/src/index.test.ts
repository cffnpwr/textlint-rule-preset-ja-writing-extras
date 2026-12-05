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
    rules: [{ ruleId: "no-emoji", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("no-emoji", () => {
  it.each([
    { name: "文が絵文字を含まないとき指摘しない", text: "テストは成功した。" },
    { name: "文が矢印を含むとき指摘しない", text: "A → B" },
    { name: "文が絵文字表示を既定としない記号を含むとき指摘しない", text: "©®™→✓※○×●★☆♪①〒℃♥❤☺⚠▶✔☝" },
    { name: "文が数字・#・*を含むとき指摘しない", text: "手順1と#2と3*4です。" },
    { name: "絵文字に異体字セレクタU+FE0Eが続くとき指摘しない", text: "完了✅\uFE0Eです。" },
    { name: "絵文字がインラインコードの中にあるとき指摘しない", text: "`✅`" },
    { name: "絵文字がコードブロックの中にあるとき指摘しない", text: "```\n✅ 成功 🎉\n```" },
    { name: "絵文字が引用の中にあるとき指摘しない", text: "> テストは成功した🎉" },
    { name: "絵文字がallowsの指定に一致するとき指摘しない", options: { allows: ["✅", "⚠"] }, text: "✅ テストは成功した。" },
    {
      name: "絵文字とallowsの指定の違いが異体字セレクタU+FE0Fの有無だけであるとき指摘しない",
      options: { allows: ["✅", "⚠"] },
      text: "⚠\uFE0F 注意する。",
    },
  ])("[positive] $name", async ({ text, options }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual([]);
  });

  it.each([
    {
      name: "文頭に絵文字があるとき絵文字の範囲を指摘する",
      text: "✅ テストは成功した。",
      want: [
        { message: "絵文字「✅」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [0, 1] },
      ],
    },
    {
      name: "文末にサロゲートペアの絵文字があるときサロゲートペア全体の範囲を指摘する",
      text: "テストは成功した🎉",
      want: [
        { message: "絵文字「🎉」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [8, 10] },
      ],
    },
    {
      name: "サロゲートペアの漢字の直後に絵文字があるとき絵文字だけの範囲を指摘する",
      text: "𠮟る🎉",
      want: [
        { message: "絵文字「🎉」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [3, 5] },
      ],
    },
    {
      name: "見出しの中に絵文字があるとき指摘する",
      text: "## 🚀 はじめに",
      want: [
        { message: "絵文字「🚀」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [3, 5] },
      ],
    },
    {
      name: "箇条書きの2つの項目に絵文字があるとき項目ごとに指摘する",
      text: "- 完了 ✅\n- 🎉 公開",
      want: [
        { message: "絵文字「✅」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [5, 6] },
        { message: "絵文字「🎉」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [9, 11] },
      ],
    },
    {
      name: "テーブルセルの中に絵文字があるとき指摘する",
      text: "| 項目 | 結果 |\n| --- | --- |\n| テスト | ✅ |",
      want: [
        { message: "絵文字「✅」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [34, 35] },
      ],
    },
    {
      name: "強調の中に絵文字があるとき指摘する",
      text: "**✅ 完了**です。",
      want: [
        { message: "絵文字「✅」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [2, 3] },
      ],
    },
    {
      name: "リンクの表示テキストの中に絵文字があるとき指摘する",
      text: "[🚀 導入](https://example.com/)を読む。",
      want: [
        { message: "絵文字「🚀」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [1, 3] },
      ],
    },
    {
      name: "記号に異体字セレクタU+FE0Fが続くとき異体字セレクタを含む範囲を1件で指摘する",
      text: "⚠\uFE0F 注意する。©\uFE0F",
      want: [
        { message: "絵文字「⚠\uFE0F」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [0, 2] },
        { message: "絵文字「©\uFE0F」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [8, 10] },
      ],
    },
    {
      name: "国旗があるとき1件で指摘する",
      text: "日本🇯🇵です。",
      want: [
        { message: "絵文字「🇯🇵」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [2, 6] },
      ],
    },
    {
      name: "タグ文字による地域の旗があるとき1件で指摘する",
      text: "旗\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}です。",
      want: [
        {
          message: "絵文字「\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。",
          range: [1, 15],
        },
      ],
    },
    {
      name: "ZWJシーケンスがあるとき1件で指摘する",
      text: "家族\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}です。",
      want: [
        {
          message: "絵文字「\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。",
          range: [2, 13],
        },
      ],
    },
    {
      name: "異体字セレクタを含むZWJシーケンスがあるとき1件で指摘する",
      text: "\u{1F3F3}\uFE0F\u200D\u{1F308}を掲げる。",
      want: [
        {
          message: "絵文字「\u{1F3F3}\uFE0F\u200D\u{1F308}」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。",
          range: [0, 6],
        },
      ],
    },
    {
      name: "絵文字に肌の色の修飾子が付いているとき修飾子を含む範囲を1件で指摘する",
      text: "\u{1F44D}\u{1F3FD}と☝\u{1F3FB}",
      want: [
        {
          message: "絵文字「\u{1F44D}\u{1F3FD}」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。",
          range: [0, 4],
        },
        { message: "絵文字「☝\u{1F3FB}」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [5, 8] },
      ],
    },
    {
      name: "キーキャップがあるとき1件で指摘する",
      text: "1\uFE0F\u20E3 手順を読む。",
      want: [
        {
          message: "絵文字「1\uFE0F\u20E3」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。",
          range: [0, 3],
        },
      ],
    },
    {
      name: "絵文字が連続するとき1つずつ指摘する",
      text: "公開した🎉🎉🇯🇵🇺🇸",
      want: [
        { message: "絵文字「🎉」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [4, 6] },
        { message: "絵文字「🎉」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [6, 8] },
        { message: "絵文字「🇯🇵」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [8, 12] },
        { message: "絵文字「🇺🇸」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [12, 16] },
      ],
    },
    {
      name: "絵文字がインラインコードの中と外にあるとき外の絵文字だけを指摘する",
      text: "`✅`は✅と書く。",
      want: [
        { message: "絵文字「✅」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [4, 5] },
      ],
    },
    {
      name: "allowsの指定に一致しない絵文字があるとき一致しない絵文字だけを指摘する",
      options: { allows: ["✅", "⚠"] },
      text: "✅ 成功🎉",
      want: [
        { message: "絵文字「🎉」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [4, 6] },
      ],
    },
    {
      name: "allowsの指定がZWJシーケンスの一部だけであるときシーケンス全体を指摘する",
      options: { allows: ["\u{1F468}"] },
      text: "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}",
      want: [
        {
          message: "絵文字「\u{1F468}\u200D\u{1F469}\u200D\u{1F467}」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。",
          range: [0, 8],
        },
      ],
    },
    {
      name: "skipBlockQuoteがfalseで引用の中に絵文字があるとき指摘する",
      options: { skipBlockQuote: false },
      text: "> テストは成功した🎉",
      want: [
        { message: "絵文字「🎉」が使われています。絵文字で強調せず、伝える内容を文章で書いてください。", range: [10, 12] },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "オプションが未知のキーallowを含むときTypeErrorを投げる", options: { allow: [] } },
    { name: "allowsが配列でないときTypeErrorを投げる", options: { allows: "✅" } },
    { name: "allowsの要素が文字列でないときTypeErrorを投げる", options: { allows: [1] } },
    { name: "skipBlockQuoteが真偽値でないときTypeErrorを投げる", options: { skipBlockQuote: "yes" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
