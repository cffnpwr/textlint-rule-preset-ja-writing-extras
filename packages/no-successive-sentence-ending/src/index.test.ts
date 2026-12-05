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
    rules: [{ ruleId: "no-successive-sentence-ending", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("no-successive-sentence-ending", () => {
  it.each([
    {
      name: "同じ文末の文が4文続くとき指摘しない",
      text: "発行にはcertbotを使う。\n配置にはscpを使う。\n再起動にはsystemctlを使う。\n確認にはopensslを使う。",
    },
    {
      name: "同じ文末の連続の途中に別の文末の文があるとき指摘しない",
      text: "Aを使う。\nBを使う。\nCを使う。\nDを選ぶ。\nEを使う。\nFを使う。",
    },
    {
      name: "同じ文末の連続の途中に体言止めの文があるとき指摘しない",
      text: "Aを使う。\nBを使う。\nCを使う。\nDの設定。\nEを使う。\nFを使う。",
    },
    { name: "体言止めの文が5文続くとき指摘しない", text: "Aの設定。\nBの設定。\nCの設定。\nDの設定。\nEの設定。" },
    {
      name: "文末の助動詞が同じで前の動詞が異なるとき指摘しない",
      text: "Aを読み込みます。\nBを変換します。\nCを読み込みます。\nDを保存します。\nEを確認します。",
    },
    {
      name: "文末の動詞が同じで後ろの助動詞が異なるとき指摘しない",
      text: "Aを使った。\nBを使う。\nCを使う。\nDを使う。\nEを使う。",
    },
    {
      name: "同じ文末の5文の途中に見出しがあるとき指摘しない",
      text: "Aを使う。\nBを使う。\n\n## 見出し\n\nCを使う。\nDを使う。\nEを使う。",
    },
    {
      name: "同じ文末の文が本文に4文あり箇条書きに3文あるとき指摘しない",
      text: "Aを使う。\nBを使う。\n\n- Xを使う。\n- Yを使う。\n- Zを使う。\n\nCを使う。\nDを使う。",
    },
    {
      name: "同じ文末の5文が全て箇条書きの中にあるとき指摘しない",
      text: "- Aを使う。\n- Bを使う。\n- Cを使う。\n- Dを使う。\n- Eを使う。",
    },
    {
      name: "同じ文末の文が本文に4文あり表に2文あるとき指摘しない",
      text: "Aを使う。\nBを使う。\n\n| Xを使う。 |\n| --- |\n| Yを使う。 |\n\nCを使う。\nDを使う。",
    },
    {
      name: "同じ文末の文が本文に4文あり引用に1文あるとき指摘しない",
      text: "Aを使う。\nBを使う。\n\n> Xを使う。\n\nCを使う。\nDを使う。",
    },
    {
      name: "同じ文末の5文が全て引用の中にあるとき指摘しない",
      text: "> Aを使う。\n> Bを使う。\n> Cを使う。\n> Dを使う。\n> Eを使う。",
    },
    {
      name: "同じ文末の文が本文に4文ありコードブロックに1文あるとき指摘しない",
      text: "Aを使う。\nBを使う。\n\n```\nXを使う。\n```\n\nCを使う。\nDを使う。",
    },
    {
      name: "5文目の文末の語がインラインコードであるとき指摘しない",
      text: "Aを使う。\nBを使う。\nCを使う。\nDを使う。\nEを`使う`。",
    },
    { name: "maxが2で同じ文末の文が2文続くとき指摘しない", options: { max: 2 }, text: "Aを使う。\nBを使う。" },
  ])("[positive] $name", async ({ text, options }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual([]);
  });

  it.each([
    {
      name: "同じ文末の文が5文続くとき5文目の文末の語を指摘する",
      text: "発行にはcertbotを使う。\n配置にはscpを使う。\n再起動にはsystemctlを使う。\n確認にはopensslを使う。\n通知にはメールを使う。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [71, 73],
        },
      ],
    },
    {
      name: "同じ文末の文が7文続くとき5文目だけを1件で指摘する",
      text: "Aを使う。\nBを使う。\nCを使う。\nDを使う。\nEを使う。\nFを使う。\nGを使う。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [26, 28],
        },
      ],
    },
    {
      name: "5文の連続が別の文末の文を挟んで2つあるとき連続ごとに指摘する",
      text: "Aを使う。Bを使う。Cを使う。Dを使う。Eを使う。Fです。Gを使う。Hを使う。Iを使う。Jを使う。Kを使う。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [22, 24],
        },
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [51, 53],
        },
      ],
    },
    {
      name: "同じ文末の5文が3つの段落に分かれているとき段落をまたいで数える",
      text: "Aを使う。\nBを使う。\n\nCを使う。\nDを使う。\n\nEを使う。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [28, 30],
        },
      ],
    },
    {
      name: "同じ文末の5文の途中に別の文末の箇条書きがあるとき箇条書きを除いて数える",
      text: "Aを使う。\nBを使う。\n\n- Xを選ぶ。\n\nCを使う。\nDを使う。\nEを使う。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [36, 38],
        },
      ],
    },
    {
      name: "文末が助動詞だけの文が5文続くとき助動詞を指摘する",
      text: "Aです。\nBです。\nCです。\nDです。\nEです。",
      want: [
        {
          message: "「です」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [21, 23],
        },
      ],
    },
    {
      name: "文末が動詞と助動詞の文が5文続くとき動詞を含む範囲を指摘する",
      text: "Aを読み込みます。\nBを読み込みます。\nCを読み込みます。\nDを読み込みます。\nEを読み込みます。",
      want: [
        {
          message: "「読み込みます」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [42, 48],
        },
      ],
    },
    {
      name: "名詞が異なるサ変動詞の文が5文続くとき「する」を同じ文末として指摘する",
      text: "Aを変更する。\nBを保存する。\nCを確認する。\nDを実行する。\nEを削除する。",
      want: [
        {
          message: "「する」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [36, 38],
        },
      ],
    },
    {
      name: "5文目の文末の語が強調の中にあるときマークアップを含まない範囲を指摘する",
      text: "Aを使う。\nBを使う。\nCを使う。\nDを使う。\nEを**使う**。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [28, 30],
        },
      ],
    },
    {
      name: "5文目に句点がないとき同じ文末として数える",
      text: "Aを使う。\nBを使う。\nCを使う。\nDを使う。\n`E`を使う",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [28, 30],
        },
      ],
    },
    {
      name: "文末の語の前にサロゲートペアがあるときUTF-16単位の位置を指摘する",
      text: "Aを使う。Bを使う。Cを使う。Dを使う。😀を使う！",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [23, 25],
        },
      ],
    },
    {
      name: "改行がCRLFのときCRを含めた位置を指摘する",
      text: "Aを使う。\r\nBを使う。\r\nCを使う。\r\nDを使う。\r\nEを使う。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [30, 32],
        },
      ],
    },
    {
      name: "maxが2で同じ文末の文が3文続くとき3文目を指摘する",
      options: { max: 2 },
      text: "Aを使う。\nBを使う。\nCを使う。",
      want: [
        {
          message: "「使う」で終わる文が3文続いています。同じ文末の連続は2文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [14, 16],
        },
      ],
    },
    {
      name: "skipBlockQuoteがfalseで同じ文末の文が本文に4文あり引用に1文あるとき引用の文を含めて数える",
      options: { skipBlockQuote: false },
      text: "Aを使う。\nBを使う。\n\n> Xを使う。\n\nCを使う。\nDを使う。",
      want: [
        {
          message: "「使う」で終わる文が5文続いています。同じ文末の連続は4文までにしてください。文末の表現を変えるか、文をまとめてください。",
          range: [30, 32],
        },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "オプションが未知のキーmaximumを含むときTypeErrorを投げる", options: { maximum: 4 } },
    { name: "maxが数値でないときTypeErrorを投げる", options: { max: "4" } },
    { name: "maxが0であるときTypeErrorを投げる", options: { max: 0 } },
    { name: "maxが小数であるときTypeErrorを投げる", options: { max: 2.5 } },
    { name: "skipBlockQuoteが真偽値でないときTypeErrorを投げる", options: { skipBlockQuote: "true" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
