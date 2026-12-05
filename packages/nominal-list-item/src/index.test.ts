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
    rules: [{ ruleId: "nominal-list-item", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("nominal-list-item", () => {
  it.each([
    { name: "項目が名詞で終わるとき指摘しない", text: "1. リポジトリのクローン\n2. 値の検証\n\n- 対応するOS: macOS\n- 使用可能" },
    { name: "項目が非自立の名詞で終わるとき指摘しない", text: "- 書式が不正な場合\n- ファイルを開くとき\n- 値を使うこと\n- 値を返すもの" },
    { name: "項目が動詞の連用形で終わるとき指摘しない", text: "- 設定ファイルの読み込み\n- モードの切り替え\n- 値を読み込み" },
    { name: "項目が「なし」で終わるとき指摘しない", text: "- 制限なし" },
    {
      name: "項目がインラインコードで終わるとき指摘しない",
      text: "- `--since 3`\n- 既定値は`する`。\n- `InvalidFormatError`: 書式が不正な場合",
    },
    {
      name: "項目がリンク・画像で終わるとき指摘しない",
      text: "- [値を検証する](https://example.com)\n- [値を検証する](https://example.com)。\n- ![値を検証する](a.png)",
    },
    { name: "項目が強調の中のインラインコードで終わるとき指摘しない", text: "- 既定値は**`する`**" },
    { name: "項目の最初の段落が体言止めで2つ目の段落が述語で終わるとき指摘しない", text: "- 値の検証\n\n  値が不正な場合はエラーを返す。" },
    { name: "項目が段落を持たない・空であるとき指摘しない", text: "- ```\n  する\n  ```\n-\n- 値の検証" },
    { name: "述語で終わる段落・見出しが箇条書きの外にあるとき指摘しない", text: "値を検証する\n\n## 値を検証する" },
    { name: "述語で終わる項目が引用の中にあるとき指摘しない", text: "> - 値を検証する" },
    {
      name: "skipBlockQuoteがfalseで引用の中の項目が体言止めであるとき指摘しない",
      options: { skipBlockQuote: false },
      text: "> - 値の検証",
    },
  ])("[positive] $name", async ({ text, options }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual([]);
  });

  it.each([
    {
      name: "項目が動詞の基本形で終わるとき動詞の範囲を指摘する",
      text: "- 値を検証する",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [6, 8],
        },
      ],
    },
    {
      name: "番号付きの項目が助動詞「ます」で終わるとき助動詞の範囲を指摘する",
      text: "1. リポジトリをクローンします",
      want: [
        {
          message: "箇条書きの項目が助動詞「ます」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [14, 16],
        },
      ],
    },
    {
      name: "項目が形容詞で終わるとき形容詞の範囲を指摘する",
      text: "- 設定ファイルがない",
      want: [
        {
          message: "箇条書きの項目が形容詞「ない」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [9, 11],
        },
      ],
    },
    {
      name: "3つの項目が助動詞「です」「た」「ない」で終わるとき項目ごとに指摘する",
      text: "- 仕様です\n- 値を検証した\n- 値を返さない",
      want: [
        {
          message: "箇条書きの項目が助動詞「です」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [4, 6],
        },
        {
          message: "箇条書きの項目が助動詞「た」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [14, 15],
        },
        {
          message: "箇条書きの項目が助動詞「ない」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [22, 24],
        },
      ],
    },
    {
      name: "タスクリストの項目が「ください」で終わるとき「ください」の範囲を指摘する",
      text: "- [ ] 実行してください",
      want: [
        {
          message: "箇条書きの項目が動詞「ください」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [10, 14],
        },
      ],
    },
    {
      name: "述語の後ろに句点・閉じ括弧・コロンがあるとき記号を除いた述語の範囲を指摘する",
      text: "- 値を検証する。\n- 値の検証（必須とする）\n- 次を実行する:",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [6, 8],
        },
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [20, 22],
        },
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [30, 32],
        },
      ],
    },
    {
      name: "入れ子の箇条書きの3つの階層の項目が述語で終わるとき項目ごとに指摘する",
      text: "- 値を検証する\n  - 結果を返す\n    1. 終了します",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [6, 8],
        },
        {
          message: "箇条書きの項目が動詞「返す」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [16, 18],
        },
        {
          message: "箇条書きの項目が助動詞「ます」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [29, 31],
        },
      ],
    },
    {
      name: "項目の段落が2行で両方の行が述語で終わるとき段落の末尾だけを1件で指摘する",
      text: "- 値を検証する。\n  結果を返す。",
      want: [
        {
          message: "箇条書きの項目が動詞「返す」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [15, 17],
        },
      ],
    },
    {
      name: "項目の最初の段落が述語で終わり2つ目の段落が体言止めのとき最初の段落を指摘する",
      text: "- 値を検証する\n\n  値の検証",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [6, 8],
        },
      ],
    },
    {
      name: "述語が強調の中にあるときマークアップを含まない範囲を指摘する",
      text: "- **値を検証する**",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [8, 10],
        },
      ],
    },
    {
      name: "述語の途中に強調のマークアップがあるとき述語の先頭から末尾の文字までの範囲を指摘する",
      text: "- 値を検証す**る**",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [6, 10],
        },
      ],
    },
    {
      name: "インラインコードの後ろに述語が続くとき述語の範囲を指摘する",
      text: "- `--since`を指定する",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [14, 16],
        },
      ],
    },
    {
      name: "述語の前にサロゲートペアがあるときUTF-16単位の位置を指摘する",
      text: "- 😀を使う",
      want: [
        {
          message: "箇条書きの項目が動詞「使う」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [5, 7],
        },
      ],
    },
    {
      name: "改行がCRLFのときCRを含めた位置を指摘する",
      text: "- 値の検証\r\n- 値を検証する\r\n",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [14, 16],
        },
      ],
    },
    {
      name: "skipBlockQuoteがfalseで引用の中の項目が述語で終わるとき指摘する",
      options: { skipBlockQuote: false },
      text: "> - 値を検証する",
      want: [
        {
          message: "箇条書きの項目が動詞「する」で終わっています。「値を検証する」ではなく「値の検証」のように、体言止めで書いてください。",
          range: [8, 10],
        },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "オプションが未知のキーskipQuoteを含むときTypeErrorを投げる", options: { skipQuote: true } },
    { name: "skipBlockQuoteが真偽値でないときTypeErrorを投げる", options: { skipBlockQuote: "true" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
