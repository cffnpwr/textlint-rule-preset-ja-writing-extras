import { describe, expect, it } from "bun:test";

import type { TextlintKernelRule } from "@textlint/kernel";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";

import preset from "./index.ts";

const kernel = new TextlintKernel();

const presetRules: TextlintKernelRule[] = Object.entries(preset.rules).map(([ruleId, rule]) => ({
  ruleId,
  rule,
  options: preset.rulesConfig[ruleId],
}));

const lint = async (text: string, rules: TextlintKernelRule[]): Promise<readonly { ruleId: string; range: readonly [number, number]; }[]> => {
  const result = await kernel.lintText(text, {
    ext: ".md",
    filePath: "test.md",
    plugins: [{ pluginId: "markdown", plugin: markdown }],
    rules,
  });
  return result.messages.map(({ ruleId, range }) => ({ ruleId, range }));
};

describe("preset-ja-writing-extras", () => {
  it("[positive] どの規則にも違反しない文書のとき指摘しない", async () => {
    const text = "これは正しい一文です。\n読点の後で、\n折り返した文も正しい書き方です。\n\nまた、接続詞は段落内1回なら問題ありません。\n";

    const findings = await lint(text, presetRules);

    expect(findings).toEqual([]);
  });

  it("[positive] 4個の規則に1箇所ずつ違反する文書のとき規則ごとに1件ずつ指摘する", async () => {
    const text = "これはダッシュ——を含む文です。一行に二文もあります。\n\nまた、一つ目の理由です。\n文の途中\nで改行しています。\nまた、二つ目の理由です。\n";

    const findings = await lint(text, presetRules);

    expect(findings).toEqual([
      { ruleId: "no-dash", range: [7, 9] },
      { ruleId: "sentence-per-line", range: [16, 27] },
      { ruleId: "no-arbitrary-line-break", range: [46, 47] },
      { ruleId: "no-doubled-additive-conjunction", range: [57, 59] },
    ]);
  });

  it("[positive] ダッシュだけを含む文のときno-dashだけが指摘する", async () => {
    const findings = await lint("これは——ダッシュです。", presetRules);

    expect(findings).toEqual([{ ruleId: "no-dash", range: [3, 5] }]);
  });

  it("[positive] no-dashのオプションがfalseでダッシュを含む文のとき指摘しない", async () => {
    const rulesWithoutDash = presetRules.map((rule) => (rule.ruleId === "no-dash" ? { ...rule, options: false } : rule));

    const findings = await lint("これは——ダッシュです。", rulesWithoutDash);

    expect(findings).toEqual([]);
  });
});
