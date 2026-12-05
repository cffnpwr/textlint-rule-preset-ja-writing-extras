import { describe, expect, it } from "bun:test";

import type { TextlintKernelOptions } from "@textlint/kernel";
import type { TextlintRuleOptions } from "@textlint/types";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";

import rule from "./index.ts";

type Suggestion = { id: string; message: string; fix: { range: readonly [number, number]; text: string; }; };

type Finding = { message: string; range: readonly [number, number]; suggestions: Suggestion[] | undefined; };

const kernel = new TextlintKernel();

const messageOf = (word: string, previousWords: string): string => `累加の接続詞「${word}」が使われていますが、同じ段落内で既に${previousWords}が使われています。接続詞を削るか、文や段落の構成を見直してください。`;

const removalOf = (word: string, range: [number, number]): Suggestion[] => [
  { id: "remove-conjunction", message: `接続詞「${word}」と直後の読点を削除します。`, fix: { range, text: "" } },
];

const kernelOptionsOf = (options?: TextlintRuleOptions): TextlintKernelOptions => ({
  ext: ".md",
  filePath: "test.md",
  plugins: [{ pluginId: "markdown", plugin: markdown }],
  rules: [{ ruleId: "no-doubled-additive-conjunction", rule, options }],
});

const lint = async (text: string, options?: TextlintRuleOptions): Promise<readonly Finding[]> => {
  const result = await kernel.lintText(text, kernelOptionsOf(options));
  return result.messages.map(({ message, range, suggestions }) => ({ message, range, suggestions }));
};

describe("no-doubled-additive-conjunction", () => {
  it.each([
    {
      name: "段落内で累加の接続詞が1回だけのとき指摘しない",
      text: "また、一回だけの使用は問題ありません。",
      want: [],
    },
    {
      name: "累加の接続詞が別々の段落に1回ずつあるとき指摘しない",
      text: "また、一つ目の段落です。\n\nさらに、別の段落なら問題ありません。",
      want: [],
    },
    {
      name: "文頭の「また」の直後が読点でないとき指摘しない",
      text: "またの機会にお願いします。また聞きした話です。",
      want: [],
    },
    {
      name: "「加えて」が文の途中にあるとき指摘しない",
      text: "料理に加えて混ぜます。文中の用法は対象外です。",
      want: [],
    },
    {
      name: "引用内で累加の接続詞が2回あるとき指摘しない",
      text: "> また、引用です。また、引用は対象外です。",
      want: [],
    },
    {
      name: "1回目の「また、」がインラインコード内にあるとき指摘しない",
      text: "`また、`コードで始まる文は対象外です。\nまた、この段落では1回目の使用です。",
      want: [],
    },
    {
      name: "2回目の接続詞の読点だけを強調記号で囲んだとき指摘しない",
      text: "また、Aです。さらに**、**Bです。",
      want: [],
    },
    {
      name: "同じ接続詞が2回あるとき2回目を指摘し接続詞と読点の削除を提案する",
      text: "また、一つ目です。\nまた、二つ目です。",
      want: [{ message: messageOf("また", "「また」"), range: [10, 12], suggestions: removalOf("また", [10, 13]) }],
    },
    {
      name: "異なる累加の接続詞が1回ずつあるとき2つ目を指摘する",
      text: "さらに、一つ目です。\nまた、二つ目です。",
      want: [{ message: messageOf("また", "「さらに」"), range: [11, 13], suggestions: removalOf("また", [11, 14]) }],
    },
    {
      name: "累加の接続詞が3回あるとき2回目と3回目をそれより前の接続詞の一覧とともに指摘する",
      text: "また、一。\nさらに、二。\n加えて、三。",
      want: [
        { message: messageOf("さらに", "「また」"), range: [6, 9], suggestions: removalOf("さらに", [6, 10]) },
        { message: messageOf("加えて", "「また」・「さらに」"), range: [13, 16], suggestions: removalOf("加えて", [13, 17]) },
      ],
    },
    {
      name: "1回目の接続詞が強調で囲まれているとき2回目を指摘する",
      text: "**また**、一つ目です。\nまた、二つ目です。",
      want: [{ message: messageOf("また", "「また」"), range: [14, 16], suggestions: removalOf("また", [14, 17]) }],
    },
    {
      name: "2回目の接続詞の読点の直後がインラインコードのとき読点までの削除を提案する",
      text: "また、Aです。さらに、`code`です。",
      want: [{ message: messageOf("さらに", "「また」"), range: [7, 10], suggestions: removalOf("さらに", [7, 11]) }],
    },
    {
      name: "2回目の接続詞の読点の直後が強調のとき読点までの削除を提案する",
      text: "また、Aです。さらに、**強調**です。",
      want: [{ message: messageOf("さらに", "「また」"), range: [7, 10], suggestions: removalOf("さらに", [7, 11]) }],
    },
    {
      name: "2回目の接続詞の読点が段落の末尾のとき読点までの削除を提案する",
      text: "また、Aです。さらに、",
      want: [{ message: messageOf("さらに", "「また」"), range: [7, 10], suggestions: removalOf("さらに", [7, 11]) }],
    },
    {
      name: "2回目の接続詞が強調で囲まれているとき強調記号を除いた範囲を指摘し削除を提案しない",
      text: "また、Aです。\n**さらに**、Bです。",
      want: [{ message: messageOf("さらに", "「また」"), range: [10, 13], suggestions: undefined }],
    },
    {
      name: "conjunctionsにない「また」が2回あるとき指摘しない",
      options: { conjunctions: ["さらに"] },
      text: "また、一つ目です。また、二つ目です。",
      want: [],
    },
    {
      name: "conjunctionsに指定した「しかし」が2回あるとき2回目を指摘する",
      options: { conjunctions: ["しかし"] },
      text: "しかし、一。しかし、二。",
      want: [{ message: messageOf("しかし", "「しかし」"), range: [6, 9], suggestions: removalOf("しかし", [6, 10]) }],
    },
    {
      name: "skipBlockQuoteがfalseで引用内に同じ接続詞が2回あるとき2回目を指摘する",
      options: { skipBlockQuote: false },
      text: "> また、一。また、二。",
      want: [{ message: messageOf("また", "「また」"), range: [7, 9], suggestions: removalOf("また", [7, 10]) }],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const findings = await lint(text, options);

    expect(findings).toEqual(want);
  });

  it("[positive] 同じ接続詞が2回あるテキストを自動修正したときテキストを変更しない", async () => {
    const text = "また、一つ目です。\nまた、二つ目です。";

    const result = await kernel.fixText(text, kernelOptionsOf());

    expect(result.output).toBe(text);
  });

  it.each([
    { name: "オプションの不明なキーconjunctionがあるときTypeErrorで失敗する", options: { conjunction: [] } },
    { name: "オプションのconjunctionsが配列でないときTypeErrorで失敗する", options: { conjunctions: "" } },
    { name: "オプションのskipBlockQuoteが真偽値でないときTypeErrorで失敗する", options: { skipBlockQuote: "true" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("また、一回だけの使用は問題ありません。", options)).rejects.toThrow(TypeError);
  });
});
