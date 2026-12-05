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
    rules: [{ ruleId: "no-mixed-sentence-style", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("no-mixed-sentence-style", () => {
  it.each([
    {
      name: "本文が敬体の文だけのとき指摘しない",
      text: "値を返します。結果を表示しました。値は省略できません。値を指定してください。",
    },
    {
      name: "本文が常体の文だけのとき指摘しない",
      text: "値を使う。値を返した。これは仕様である。値がない。",
    },
    {
      name: "本文が敬体だけ・箇条書きが常体だけ・見出しが常体だけのとき指摘しない",
      text: "## 値を検証する\n\n本文は敬体です。値を返します。\n\n- 値を検証する\n- 結果を返す。",
    },
    {
      name: "敬体の本文に体言止め・連用形・「こと」・「なし」で終わる文があるとき指摘しない",
      text: "値を返します。対応するOSはmacOS。値の読み込み。値を使うこと。制限なし。",
    },
    {
      name: "敬体の本文に「」で終わる文とインラインコードで終わる文があるとき指摘しない",
      text: "値を返します。メッセージは「値を使う」。既定値は`使う`。",
    },
    {
      name: "敬体の文が「」で囲まれた常体の文を含むとき指摘しない",
      text: "値を返します。彼は「値を使う。」と言いました。",
    },
    {
      name: "「ですが」「であり」が文の途中にあり文末の文体がそろっているとき指摘しない",
      text: "値を返します。値であり、返します。\n\n- 値ですが、使う\n- 値を返す",
    },
    {
      name: "敬体の文の末尾に常体の括弧書きがあるとき指摘しない",
      text: "値を返します（既定値を使う）。結果を表示します。",
    },
    {
      name: "敬体の本文に終助詞で終わる敬体の文があるとき指摘しない",
      text: "値を返します。値を返しますか？便利ですね。",
    },
    {
      name: "敬体の本文と異なる常体の文が引用・コードブロック・表の中にあるとき指摘しない",
      text: "値を返します。\n\n> 値を使う。\n\n```\n値を使う。\n```\n\n| 値を使う。 |\n| --- |\n| 値を使う。 |",
    },
    {
      name: "preferInBodyがplainで本文が常体の文だけのとき指摘しない",
      options: { preferInBody: "plain" },
      text: "値を使う。値を返す。",
    },
    {
      name: "preferInListがplain・preferInHeaderがpoliteで箇条書きが常体・見出しが敬体のとき指摘しない",
      options: { preferInList: "plain", preferInHeader: "polite" },
      text: "- 値を使う\n\n## 値を返します\n\n本文です。",
    },
    {
      name: "skipBlockQuoteがfalseで引用の中の文が本文と同じ敬体のとき指摘しない",
      options: { skipBlockQuote: false },
      text: "値を返します。\n\n> 値を使います。",
    },
  ])("[positive] $name", async ({ text, options }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual([]);
  });

  it.each([
    {
      name: "本文の敬体の文と常体の文が同数のとき常体の文の述語を指摘する",
      text: "CLIは設定ファイルを読み込みます。\n値がない場合、CLIは既定値を使う。",
      want: [
        {
          message: "本文に敬体と常体が混在しています。敬体の文と常体の文が同数のため、常体の文を報告します。文末を敬体（です・ます）に書き換えてください。",
          range: [34, 36],
        },
      ],
    },
    {
      name: "常体の文と敬体の文が別の段落にあるとき文書全体で数えて少ない敬体の文を指摘する",
      text: "値を使う。\n\n値を返す。\n\n値を読み込みます。",
      want: [
        {
          message: "本文に敬体と常体が混在しています。この文は敬体ですが、本文では常体の文のほうが多く使われています。文末を常体（だ・である）に書き換えてください。",
          range: [20, 22],
        },
      ],
    },
    {
      name: "本文の敬体の文が常体の文より多いとき常体の文をすべて指摘する",
      text: "値を使う。値を返す。これは仕様である。値を返しました。値を返しません。値を返しませんでした。値を返しましょう。値を返すでしょう。値を指定してください。",
      want: [
        {
          message: "本文に敬体と常体が混在しています。この文は常体ですが、本文では敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [2, 4],
        },
        {
          message: "本文に敬体と常体が混在しています。この文は常体ですが、本文では敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [7, 9],
        },
        {
          message: "本文に敬体と常体が混在しています。この文は常体ですが、本文では敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [16, 18],
        },
      ],
    },
    {
      name: "本文の常体の文が敬体の文より多いとき敬体の文をすべて指摘する",
      text: "値を返します。結果を表示します。次も同じです。値を使った。値がない。処理が速い。これは仕様だ。これは仕様である。これは仕様だった。値を返さない。値を返すか。値を返せ。",
      want: [
        {
          message: "本文に敬体と常体が混在しています。この文は敬体ですが、本文では常体の文のほうが多く使われています。文末を常体（だ・である）に書き換えてください。",
          range: [4, 6],
        },
        {
          message: "本文に敬体と常体が混在しています。この文は敬体ですが、本文では常体の文のほうが多く使われています。文末を常体（だ・である）に書き換えてください。",
          range: [13, 15],
        },
        {
          message: "本文に敬体と常体が混在しています。この文は敬体ですが、本文では常体の文のほうが多く使われています。文末を常体（だ・である）に書き換えてください。",
          range: [20, 22],
        },
      ],
    },
    {
      name: "箇条書きに常体の項目が2つ・敬体の項目が1つあり本文が敬体だけのとき箇条書きの敬体の項目だけを指摘する",
      text: "- 値を検証する\n- 結果を返す\n- 終了します\n\n本文です。",
      want: [
        {
          message: "箇条書きに敬体と常体が混在しています。この文は敬体ですが、箇条書きでは常体の文のほうが多く使われています。文末を常体（だ・である）に書き換えてください。",
          range: [22, 24],
        },
      ],
    },
    {
      name: "常体の文が項目の2つ目の段落にあり敬体の文が項目の1つ目の段落と入れ子の項目にあるとき箇条書きとして数えて常体の文を指摘する",
      text: "- 値を返します。\n\n  値を使う。\n\n  - 結果を表示します。",
      want: [
        {
          message: "箇条書きに敬体と常体が混在しています。この文は常体ですが、箇条書きでは敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [15, 17],
        },
      ],
    },
    {
      name: "指摘する文が項目の継続行にあるとき字下げを含めた位置で述語を指摘する",
      text: "- 値を検証します。\n  結果を返す。\n- 三つ目です",
      want: [
        {
          message: "箇条書きに敬体と常体が混在しています。この文は常体ですが、箇条書きでは敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [16, 18],
        },
      ],
    },
    {
      name: "見出しに常体が2つ・敬体が1つ・体言止めが1つあるとき敬体の見出しを指摘する",
      text: "## 値を検証する\n\n## 結果を返す\n\n## 終了します\n\n### 使い方",
      want: [
        {
          message: "見出しに敬体と常体が混在しています。この文は敬体ですが、見出しでは常体の文のほうが多く使われています。文末を常体（だ・である）に書き換えてください。",
          range: [27, 29],
        },
      ],
    },
    {
      name: "常体の文の全体が括弧で囲まれているとき括弧の中の述語を指摘する",
      text: "値を返します。結果を表示します。（この値は省略できる。）",
      want: [
        {
          message: "本文に敬体と常体が混在しています。この文は常体ですが、本文では敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [23, 26],
        },
      ],
    },
    {
      name: "常体の文が括弧書き・コロンで終わるとき括弧書き・コロンより前の述語を指摘する",
      text: "値を返します。結果を表示します。値を返す（省略可）。\n\n次の値は省略できる:",
      want: [
        {
          message: "本文に敬体と常体が混在しています。敬体の文と常体の文が同数のため、常体の文を報告します。文末を敬体（です・ます）に書き換えてください。",
          range: [18, 20],
        },
        {
          message: "本文に敬体と常体が混在しています。敬体の文と常体の文が同数のため、常体の文を報告します。文末を敬体（です・ます）に書き換えてください。",
          range: [34, 37],
        },
      ],
    },
    {
      name: "常体の述語が強調・リンクの中にあるときマークアップを含まない範囲を指摘する",
      text: "値を返します。結果を表示します。値を**使う**。値を[返す](https://example.com)。",
      want: [
        {
          message: "本文に敬体と常体が混在しています。敬体の文と常体の文が同数のため、常体の文を報告します。文末を敬体（です・ます）に書き換えてください。",
          range: [20, 22],
        },
        {
          message: "本文に敬体と常体が混在しています。敬体の文と常体の文が同数のため、常体の文を報告します。文末を敬体（です・ます）に書き換えてください。",
          range: [28, 30],
        },
      ],
    },
    {
      name: "常体の述語の前にサロゲートペアがあり敬体の述語の途中に強調があるときUTF-16単位の位置で常体の述語だけを指摘する",
      text: "😀を**使う**。値を返しま**す**。値を返しました。",
      want: [
        {
          message: "本文に敬体と常体が混在しています。この文は常体ですが、本文では敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [5, 7],
        },
      ],
    },
    {
      name: "改行がCRLFのときCRを含めた位置で述語を指摘する",
      text: "値を返します。\r\n値を使う。\r\n結果を表示します。\r\n",
      want: [
        {
          message: "本文に敬体と常体が混在しています。この文は常体ですが、本文では敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [11, 13],
        },
      ],
    },
    {
      name: "preferInBodyがplainで本文の敬体の文が常体の文より多いとき敬体の文をすべて指摘する",
      options: { preferInBody: "plain" },
      text: "値を返します。結果を表示します。値を使う。",
      want: [
        {
          message: "本文の文体は常体に指定されていますが、この文は敬体です。文末を常体（だ・である）に書き換えてください。",
          range: [4, 6],
        },
        {
          message: "本文の文体は常体に指定されていますが、この文は敬体です。文末を常体（だ・である）に書き換えてください。",
          range: [13, 15],
        },
      ],
    },
    {
      name: "preferInBodyがplainで本文が敬体の文だけのとき敬体の文を指摘する",
      options: { preferInBody: "plain" },
      text: "値を返します。",
      want: [
        {
          message: "本文の文体は常体に指定されていますが、この文は敬体です。文末を常体（だ・である）に書き換えてください。",
          range: [4, 6],
        },
      ],
    },
    {
      name: "preferInBodyがplainで箇条書きの敬体の項目と常体の項目が同数のとき箇条書きは数で判定して常体の項目を指摘する",
      options: { preferInBody: "plain" },
      text: "値を使う。\n\n- 値を返します\n- 値を使う",
      want: [
        {
          message: "箇条書きに敬体と常体が混在しています。敬体の文と常体の文が同数のため、常体の文を報告します。文末を敬体（です・ます）に書き換えてください。",
          range: [20, 22],
        },
      ],
    },
    {
      name: "preferInListがplain・preferInHeaderがpoliteで箇条書きが敬体・見出しが常体のとき両方を指摘する",
      options: { preferInList: "plain", preferInHeader: "polite" },
      text: "- 値を返します\n\n## 値を使う\n\n本文です。",
      want: [
        {
          message: "箇条書きの文体は常体に指定されていますが、この文は敬体です。文末を常体（だ・である）に書き換えてください。",
          range: [6, 8],
        },
        {
          message: "見出しの文体は敬体に指定されていますが、この文は常体です。文末を敬体（です・ます）に書き換えてください。",
          range: [15, 17],
        },
      ],
    },
    {
      name: "skipBlockQuoteがfalseで常体の文が引用の中にあり敬体の文が本文に2つあるとき引用の文を本文として数えて指摘する",
      options: { skipBlockQuote: false },
      text: "値を返します。結果を表示します。\n\n> 値を使う。",
      want: [
        {
          message: "本文に敬体と常体が混在しています。この文は常体ですが、本文では敬体の文のほうが多く使われています。文末を敬体（です・ます）に書き換えてください。",
          range: [22, 24],
        },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "オプションが未知のキーpreferを含むときTypeErrorを投げる", options: { prefer: "polite" } },
    { name: "preferInBodyが定義されていない文字列であるときTypeErrorを投げる", options: { preferInBody: "desumasu" } },
    { name: "preferInListが文字列でないときTypeErrorを投げる", options: { preferInList: true } },
    { name: "preferInHeaderが定義されていない文字列であるときTypeErrorを投げる", options: { preferInHeader: "dearu" } },
    { name: "skipBlockQuoteが真偽値でないときTypeErrorを投げる", options: { skipBlockQuote: "true" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
