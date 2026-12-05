import { describe, expect, it } from "bun:test";

import type { TextlintKernelOptions } from "@textlint/kernel";
import type { TextlintRuleOptions } from "@textlint/types";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";

import rule from "./index.ts";

const defaultMessage = "文の途中で改行しています。改行は「、」・「。」・「！」・「？」・「」」・「』」・「）」・「］」・「】」・「,」・「.」・「!」・「?」・「)」・「]」の直後でのみ行ってください。";

const kernel = new TextlintKernel();

const kernelOptionsOf = (options?: TextlintRuleOptions): TextlintKernelOptions => ({
  ext: ".md",
  filePath: "test.md",
  plugins: [{ pluginId: "markdown", plugin: markdown }],
  rules: [{ ruleId: "no-arbitrary-line-break", rule, options }],
});

const lint = async (text: string, options?: TextlintRuleOptions): Promise<readonly { message: string; range: readonly [number, number]; }[]> => {
  const result = await kernel.lintText(text, kernelOptionsOf(options));
  return result.messages.map(({ message, range }) => ({ message, range }));
};

const fix = async (text: string, options?: TextlintRuleOptions): Promise<string> => {
  const result = await kernel.fixText(text, kernelOptionsOf(options));
  return result.output;
};

describe("no-arbitrary-line-break", () => {
  it.each([
    {
      name: "段落に改行がないとき指摘しない",
      text: "改行のない一文です。",
      want: [],
    },
    {
      name: "読点の直後で改行したとき指摘しない",
      text: "読点の後で、\n改行します。",
      want: [],
    },
    {
      name: "句点の直後で改行したとき指摘しない",
      text: "一文目です。\n二文目です。",
      want: [],
    },
    {
      name: "全角の閉じ括弧の直後で改行したとき指摘しない",
      text: "補足（例）\nを続けます。",
      want: [],
    },
    {
      name: "半角のカンマの直後で改行したとき指摘しない",
      text: "English text,\nwrapped after comma.",
      want: [],
    },
    {
      name: "半角の閉じ括弧の直後で改行したとき指摘しない",
      text: "英語の括弧(example)\nの直後も許可されます。",
      want: [],
    },
    {
      name: "半角の閉じ角括弧の直後で改行したとき指摘しない",
      text: "配列の[0]\nの直後も許可されます。",
      want: [],
    },
    {
      name: "読点と行末のスペース2つの直後で改行したとき指摘しない",
      text: "読点の後、  \nハードブレイクも問題ありません。",
      want: [],
    },
    {
      name: "インラインコード内で改行したとき指摘しない",
      text: "コード`a\nb`の中の改行は対象外です。",
      want: [],
    },
    {
      name: "リンクの直後で改行したとき指摘しない",
      text: "[リンク](https://example.com)\nの直後は対象外です。",
      want: [],
    },
    {
      name: "強調の直後で改行したとき指摘しない",
      text: "**強調。**\nの直後は対象外です。",
      want: [],
    },
    {
      name: "HTML要素の直後で改行したとき指摘しない",
      text: "文中でも<br>\nの直後は対象外です。",
      want: [],
    },
    {
      name: "引用内の文の途中で改行したとき指摘しない",
      text: "> 引用の\n> 改行は対象外です。",
      want: [],
    },
    {
      name: "句点の直後でCRLFの改行をしたとき指摘しない",
      text: "一文目です。\r\n二文目です。",
      want: [],
    },
    {
      name: "文の途中で改行したとき既定の記号の一覧を含むメッセージで指摘する",
      text: "文の途中\nで改行しています。",
      want: [{ message: defaultMessage, range: [4, 5] }],
    },
    {
      name: "文の途中の行末にスペース2つを置いて改行したとき指摘する",
      text: "途中で  \n改行します。",
      want: [{ message: defaultMessage, range: [5, 6] }],
    },
    {
      name: "文の途中の行末にバックスラッシュを置いて改行したとき指摘する",
      text: "途中で\\\n改行します。",
      want: [{ message: defaultMessage, range: [4, 5] }],
    },
    {
      name: "文の途中の改行が2箇所あるときそれぞれを指摘する",
      text: "一行目が途中\nで、二行目も途\n中で改行しています。",
      want: [
        { message: defaultMessage, range: [6, 7] },
        { message: defaultMessage, range: [14, 15] },
      ],
    },
    {
      name: "文の途中でCRLFの改行をしたときLFの位置を指摘する",
      text: "途中で\r\n改行します。",
      want: [{ message: defaultMessage, range: [4, 5] }],
    },
    {
      name: "skipCornerBracketが未指定で「」内の文の途中で改行したとき指摘する",
      text: "彼は「これは\n引用です」と言った。",
      want: [{ message: defaultMessage, range: [6, 7] }],
    },
    {
      name: "allowAfterに指定した記号の直後で改行したとき指摘しない",
      options: { allowAfter: [":"] },
      text: "コロンの後:\n続きです。",
      want: [],
    },
    {
      name: "allowAfterにない読点の直後で改行したときallowAfterの記号を含むメッセージで指摘する",
      options: { allowAfter: ["。"] },
      text: "読点の後で、\n改行します。",
      want: [{ message: "文の途中で改行しています。改行は「。」の直後でのみ行ってください。", range: [6, 7] }],
    },
    {
      name: "allowAfterが空の配列で読点の直後で改行したとき改行が許可されていない旨のメッセージで指摘する",
      options: { allowAfter: [] },
      text: "読点の後で、\n改行します。",
      want: [{ message: "文の途中で改行しています。改行は許可されていません。", range: [6, 7] }],
    },
    {
      name: "skipBlockQuoteがfalseで引用内の読点の直後で改行したとき指摘しない",
      options: { skipBlockQuote: false },
      text: "> 引用でも、\n> 読点の後なら問題ありません。",
      want: [],
    },
    {
      name: "skipBlockQuoteがfalseで引用内の文の途中で改行したとき指摘する",
      options: { skipBlockQuote: false },
      text: "> 引用の\n> 途中改行です。",
      want: [{ message: defaultMessage, range: [5, 6] }],
    },
    {
      name: "skipCornerBracketがtrueで「」内の文の途中で改行したとき指摘しない",
      options: { skipCornerBracket: true },
      text: "彼は「これは\n引用です」と言った。",
      want: [],
    },
    {
      name: "skipCornerBracketがtrueで「」の内と外の文の途中で改行したとき外側だけを指摘する",
      options: { skipCornerBracket: true },
      text: "彼は「これは\n引用です」と\n言った。",
      want: [{ message: defaultMessage, range: [13, 14] }],
    },
    {
      name: "skipCornerBracketがtrueで「の直前で改行したとき指摘する",
      options: { skipCornerBracket: true },
      text: "彼は\n「引用です」と言った。",
      want: [{ message: defaultMessage, range: [2, 3] }],
    },
    {
      name: "skipCornerBracketがtrueで「が閉じていないとき「より後ろの改行を指摘する",
      options: { skipCornerBracket: true },
      text: "彼は「これは\n引用です。",
      want: [{ message: defaultMessage, range: [6, 7] }],
    },
    {
      name: "skipCornerBracketがtrueで入れ子の「」の内側と外側の対の中で改行したとき指摘しない",
      options: { skipCornerBracket: true },
      text: "「外「内\n内」外\n外」",
      want: [],
    },
    {
      name: "skipCornerBracketがtrueで入れ子の外側の「が閉じていないとき内側の対の外にある改行だけを指摘する",
      options: { skipCornerBracket: true },
      text: "「あ「い\nい」う\nえ",
      want: [{ message: defaultMessage, range: [8, 9] }],
    },
    {
      name: "skipCornerBracketがtrueで「がインラインコード内にあるときコードより後ろの改行を指摘する",
      options: { skipCornerBracket: true },
      text: "`「`あ\nい",
      want: [{ message: defaultMessage, range: [4, 5] }],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const findings = await lint(text, options);

    expect(findings).toEqual(want);
  });

  it.each([
    {
      name: "和字と和字の間で改行したとき改行を削除して連結する",
      text: "これは\n文です。",
      want: "これは文です。",
    },
    {
      name: "英単語と英単語の間で改行したとき改行を半角スペースに置き換える",
      text: "use textlint\nand more",
      want: "use textlint and more",
    },
    {
      name: "英字と和字の間で改行したとき改行を削除して連結する",
      text: "textlint\nを使う",
      want: "textlintを使う",
    },
    {
      name: "行末にスペース2つを置いて改行したときスペースと改行を削除する",
      text: "これは  \n文です。",
      want: "これは文です。",
    },
    {
      name: "行末にバックスラッシュを置いて改行したときバックスラッシュと改行を削除する",
      text: "これは\\\n文です。",
      want: "これは文です。",
    },
    {
      name: "改行の次の行がインデントで始まるとき改行とインデントを削除する",
      text: "これは\n  文です。",
      want: "これは文です。",
    },
    {
      name: "文の途中でCRLFの改行をしたときCRとLFを削除する",
      text: "途中で\r\n改行します。",
      want: "途中で改行します。",
    },
    {
      name: "読点の直後で改行したときテキストを変更しない",
      text: "読点の後で、\n改行します。",
      want: "読点の後で、\n改行します。",
    },
    {
      name: "引用内の文の途中で改行したときテキストを変更しない",
      text: "> 引用の\n> 改行は対象外です。",
      want: "> 引用の\n> 改行は対象外です。",
    },
    {
      name: "skipCornerBracketがtrueで「」の内と外の文の途中で改行したとき外側の改行だけを削除する",
      options: { skipCornerBracket: true },
      text: "彼は「これは\n引用です」と\n言った。",
      want: "彼は「これは\n引用です」と言った。",
    },
  ])("[positive] 自動修正で$name", async ({ text, options, want }) => {
    const output = await fix(text, options);

    expect(output).toBe(want);
  });

  it("[positive] 自動修正後のテキストを検査したとき指摘しない", async () => {
    const output = await fix("文の途中\nで改行しています。");

    const findings = await lint(output);

    expect(findings).toEqual([]);
  });

  it.each([
    { name: "オプションの不明なキーallowsAfterがあるときTypeErrorで失敗する", options: { allowsAfter: [] } },
    { name: "オプションのallowAfterが配列でないときTypeErrorで失敗する", options: { allowAfter: "" } },
    { name: "オプションのallowAfterに2文字の要素があるときTypeErrorで失敗する", options: { allowAfter: ["、", "。」"] } },
    { name: "オプションのskipBlockQuoteが真偽値でないときTypeErrorで失敗する", options: { skipBlockQuote: 1 } },
    { name: "オプションのskipCornerBracketが真偽値でないときTypeErrorで失敗する", options: { skipCornerBracket: 1 } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("改行のない一文です。", options)).rejects.toThrow(TypeError);
  });
});
