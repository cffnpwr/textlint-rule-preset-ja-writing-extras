import { describe, expect, it } from "bun:test";

import type { TextlintRuleOptions } from "@textlint/types";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";

import rule from "./index.ts";

const kernel = new TextlintKernel();

const messageOf = (dash: string): string => `ダッシュ「${dash}」が使われています。同格・補足の挿入は括弧（）に、言い換えは句点で二文に分けるか読点でつないでください。`;

const lint = async (text: string, options?: TextlintRuleOptions): Promise<readonly { message: string; range: readonly [number, number]; }[]> => {
  const result = await kernel.lintText(text, {
    ext: ".md",
    filePath: "test.md",
    plugins: [{ pluginId: "markdown", plugin: markdown }],
    rules: [{ ruleId: "no-dash", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("no-dash", () => {
  it.each([
    {
      name: "ダッシュを含まない文のとき指摘しない",
      text: "普通の文です。",
      want: [],
    },
    {
      name: "enダッシュの両側が英字のとき指摘しない",
      text: "Curry–Howard対応の話です。",
      want: [],
    },
    {
      name: "enダッシュの両側が数字のとき指摘しない",
      text: "1–3月の予定です。",
      want: [],
    },
    {
      name: "emダッシュがインラインコード内にあるとき指摘しない",
      text: "ダッシュは `—` のようにコードで書きます。",
      want: [],
    },
    {
      name: "emダッシュがコードブロック内にあるとき指摘しない",
      text: "```\n— コードブロック内\n```",
      want: [],
    },
    {
      name: "emダッシュが引用内にあるとき指摘しない",
      text: "> 引用の—はそのままにします。",
      want: [],
    },
    {
      name: "emダッシュがオートリンクのURL内にあるとき指摘しない",
      text: "詳細は<https://example.com/a—b>を見てください。",
      want: [],
    },
    {
      name: "emダッシュが2箇所にあるときそれぞれを指摘する",
      text: "これは—強調—です。",
      want: [
        { message: messageOf("—"), range: [3, 4] },
        { message: messageOf("—"), range: [6, 7] },
      ],
    },
    {
      name: "emダッシュが2つ連続するとき1件にまとめて指摘する",
      text: "考え——それは重要です。",
      want: [{ message: messageOf("——"), range: [2, 4] }],
    },
    {
      name: "ホリゾンタルバーがあるとき指摘する",
      text: "それ―つまり補足です。",
      want: [{ message: messageOf("―"), range: [2, 3] }],
    },
    {
      name: "enダッシュの両側が和字のとき指摘する",
      text: "カリー–ハワード対応です。",
      want: [{ message: messageOf("–"), range: [3, 4] }],
    },
    {
      name: "enダッシュが強調の直後にあるとき強調記号を除いた隣の文字で判定して指摘する",
      text: "日本語**強調**–続きです。",
      want: [{ message: messageOf("–"), range: [9, 10] }],
    },
    {
      name: "enダッシュが強調内で和字に挟まれているとき指摘する",
      text: "**日本語–日本語**です。",
      want: [{ message: messageOf("–"), range: [5, 6] }],
    },
    {
      name: "emダッシュが見出し内にあるとき指摘する",
      text: "# 見出しの—です",
      want: [{ message: messageOf("—"), range: [6, 7] }],
    },
    {
      name: "emダッシュがテーブルセル内にあるとき指摘する",
      text: "| 見出し |\n| --- |\n| セル—補足 |",
      want: [{ message: messageOf("—"), range: [20, 21] }],
    },
    {
      name: "enダッシュの両側がサロゲートペアの漢字のとき指摘する",
      text: "𠮟る–𠮟るの話です。",
      want: [{ message: messageOf("–"), range: [3, 4] }],
    },
    {
      name: "emダッシュがリンクの表示テキスト内にあるとき指摘する",
      text: "詳細は[表示—テキスト](https://example.com/x)です。",
      want: [{ message: messageOf("—"), range: [6, 7] }],
    },
    {
      name: "段落の改行がCRLFのとき2行目のemダッシュを元のテキストの位置で指摘する",
      text: "一行目です。\r\nこれは—補足です。",
      want: [{ message: messageOf("—"), range: [11, 12] }],
    },
    {
      name: "skipCornerBracketが未指定でemダッシュが「」内にあるとき指摘する",
      text: "彼は「これ—です」と言った。",
      want: [{ message: messageOf("—"), range: [5, 6] }],
    },
    {
      name: "allowsの文字列がenダッシュを含む箇所に一致するとき指摘しない",
      options: { allows: ["カリー–ハワード"] },
      text: "カリー–ハワード対応です。",
      want: [],
    },
    {
      name: "allowsの正規表現がemダッシュを含む箇所に一致するとき指摘しない",
      options: { allows: ["/[ぁ-ん]+—[ぁ-ん]+/"] },
      text: "これ—ここは許容です。",
      want: [],
    },
    {
      name: "allowsの正規表現がemダッシュを含む箇所に一致しないとき指摘する",
      options: { allows: ["/[ぁ-ん]+—[ぁ-ん]+/"] },
      text: "漢字—漢字は検出です。",
      want: [{ message: messageOf("—"), range: [2, 3] }],
    },
    {
      name: "dashesにenDashがなくenダッシュの両側が和字のとき指摘しない",
      options: { dashes: { emDash: "always", horizontalBar: "always" } },
      text: "カリー–ハワード対応です。",
      want: [],
    },
    {
      name: "dashesにemDashがなくemダッシュがあるとき指摘しない",
      options: { dashes: { enDash: "japanese-both" } },
      text: "これは—ダッシュ—です。",
      want: [],
    },
    {
      name: "enDashがjapanese-eitherでenダッシュの両側が英字のとき指摘しない",
      options: { dashes: { enDash: "japanese-either" } },
      text: "A–Bです。",
      want: [],
    },
    {
      name: "enDashがjapanese-eitherでenダッシュの片側だけが和字のとき指摘する",
      options: { dashes: { enDash: "japanese-either" } },
      text: "Aは–Bです。",
      want: [{ message: messageOf("–"), range: [2, 3] }],
    },
    {
      name: "skipBlockQuoteがfalseでemダッシュが引用内にあるとき指摘する",
      options: { skipBlockQuote: false },
      text: "> 引用の—も検査します。",
      want: [{ message: messageOf("—"), range: [5, 6] }],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュが「」内にあるとき指摘しない",
      options: { skipCornerBracket: true },
      text: "彼は「これ—です」と言った。",
      want: [],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュが「」の内と外にあるとき外側だけを指摘する",
      options: { skipCornerBracket: true },
      text: "彼は「これ—です」と—言った。",
      want: [{ message: messageOf("—"), range: [10, 11] }],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュが「」の直前と直後にあるとき両方を指摘する",
      options: { skipCornerBracket: true },
      text: "あ—「い」—う",
      want: [
        { message: messageOf("—"), range: [1, 2] },
        { message: messageOf("—"), range: [5, 6] },
      ],
    },
    {
      name: "skipCornerBracketがtrueで「が閉じていないとき「より後ろのemダッシュを指摘する",
      options: { skipCornerBracket: true },
      text: "彼は「これ—です。",
      want: [{ message: messageOf("—"), range: [5, 6] }],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュが入れ子の「」の内側と外側の対の中にあるとき指摘しない",
      options: { skipCornerBracket: true },
      text: "「外「内—内」外—外」",
      want: [],
    },
    {
      name: "skipCornerBracketがtrueで入れ子の外側の「が閉じていないとき内側の対の外にあるemダッシュだけを指摘する",
      options: { skipCornerBracket: true },
      text: "「あ「い—い」う—え",
      want: [{ message: messageOf("—"), range: [8, 9] }],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュが見出しの「」内にあるとき指摘しない",
      options: { skipCornerBracket: true },
      text: "# 見出し「あ—い」",
      want: [],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュが見出しの「」外にあるとき指摘する",
      options: { skipCornerBracket: true },
      text: "# 見出し—「あ」",
      want: [{ message: messageOf("—"), range: [5, 6] }],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュがテーブルセルの「」内にあるとき指摘しない",
      options: { skipCornerBracket: true },
      text: "| a | b |\n| - | - |\n| 「あ—い」 | う |",
      want: [],
    },
    {
      name: "skipCornerBracketがtrueでemダッシュがテーブルセルの「」外にあるとき指摘する",
      options: { skipCornerBracket: true },
      text: "| a | b |\n| - | - |\n| 「あ」—い | う |",
      want: [{ message: messageOf("—"), range: [25, 26] }],
    },
    {
      name: "skipCornerBracketがtrueで「がインラインコード内にあるときコードより後ろのemダッシュを指摘する",
      options: { skipCornerBracket: true },
      text: "`「`あ—い",
      want: [{ message: messageOf("—"), range: [4, 5] }],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const findings = await lint(text, options);

    expect(findings).toEqual(want);
  });

  it.each([
    { name: "オプションの不明なキーallowがあるときTypeErrorで失敗する", options: { allow: [] } },
    { name: "オプションのallowsが配列でないときTypeErrorで失敗する", options: { allows: true } },
    { name: "オプションのdashesに不明なキーemdashがあるときTypeErrorで失敗する", options: { dashes: { emdash: "always" } } },
    { name: "オプションのdashesのemDashが定義されていない値であるときTypeErrorで失敗する", options: { dashes: { emDash: "sometimes" } } },
    { name: "オプションのskipBlockQuoteが真偽値でないときTypeErrorで失敗する", options: { skipBlockQuote: "yes" } },
    { name: "オプションのskipCornerBracketが真偽値でないときTypeErrorで失敗する", options: { skipCornerBracket: "yes" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("普通の文です。", options)).rejects.toThrow(TypeError);
  });
});
