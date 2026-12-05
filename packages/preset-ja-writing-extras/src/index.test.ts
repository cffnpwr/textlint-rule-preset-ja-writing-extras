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

  it("[positive] 12個の規則に1箇所ずつ違反する文書のとき規則ごとに1件ずつ指摘する", async () => {
    const text = [
      "# 文書",
      "",
      "## 1. 概要",
      "",
      "これはダッシュ——を含む文です。一行に二文もあります。",
      "",
      "また、一つ目の理由です。",
      "文の途中",
      "で改行しています。",
      "また、二つ目の理由です。",
      "",
      "絵文字🎉を含む文です。",
      "リポジトリの設定の変更の履歴を確認します。",
      "CLIはファイルを読み込み、形式を変換し、結果を保存します。",
      "値がない場合、CLIは既定値を使う。",
      "",
      "発行にはcertbotを使います。",
      "配置にはscpを使います。",
      "再起動にはsystemctlを使います。",
      "確認にはopensslを使います。",
      "通知にはメールを使います。",
      "",
      "- 値を検証する",
      "",
    ].join("\n");

    const findings = await lint(text, presetRules);

    expect(findings).toEqual([
      { ruleId: "no-single-child-heading", range: [6, 14] },
      { ruleId: "no-numbered-heading", range: [9, 12] },
      { ruleId: "no-dash", range: [23, 25] },
      { ruleId: "sentence-per-line", range: [32, 43] },
      { ruleId: "no-arbitrary-line-break", range: [62, 63] },
      { ruleId: "no-doubled-additive-conjunction", range: [73, 75] },
      { ruleId: "no-emoji", range: [90, 92] },
      { ruleId: "no-successive-no-particle", range: [111, 112] },
      { ruleId: "no-chained-continuative", range: [141, 142] },
      { ruleId: "no-mixed-sentence-style", range: [168, 170] },
      { ruleId: "no-successive-sentence-ending", range: [252, 256] },
      { ruleId: "nominal-list-item", range: [265, 267] },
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
