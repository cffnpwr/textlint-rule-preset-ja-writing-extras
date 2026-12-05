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
    rules: [{ ruleId: "no-single-child-heading", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};

describe("no-single-child-heading", () => {
  it.each([
    { name: "文書が見出しを持たないとき指摘しない", text: "本文だけの文書です。" },
    { name: "文書の見出しがH1の1つだけであるとき指摘しない", text: "# レート制限\n\n本文" },
    { name: "文書の見出しがH2の1つだけであるとき指摘しない", text: "## 概要\n\n本文" },
    {
      name: "見出しが下位の見出しを2つ持つとき指摘しない",
      text: "# レート制限\n\n## 設計\n\n本文\n\n## 検討した代替案\n\n### スライディングウィンドウ方式\n\n本文\n\n### 固定ウィンドウ方式\n\n本文",
    },
    { name: "H2が下位の見出しを持たないとき指摘しない", text: "# レート制限\n\n## 設計\n\n本文\n\n## 検討した代替案\n\n本文" },
    { name: "見出しがレベルを飛ばした下位の見出しを2つ持つとき指摘しない", text: "# A\n\n## B\n\n#### C\n\n#### D\n\n## E" },
    { name: "「#」で始まる行がコードブロックの中にあるとき指摘しない", text: "# A\n\n## B\n\n```sh\n### コメント\n```\n\n## C" },
    { name: "唯一の下位の見出しが引用の中にあるとき指摘しない", text: "# A\n\n## B\n\n> ### 引用の見出し\n\n## C" },
    {
      name: "checkTopLevelHeadingがfalseでH1の下位の見出しが1つだけであるとき指摘しない",
      options: { checkTopLevelHeading: false },
      text: "# A\n\n## B\n\n本文",
    },
    {
      name: "checkTopLevelHeadingがfalseで最上位のH2の下位の見出しが1つだけであるとき指摘しない",
      options: { checkTopLevelHeading: false },
      text: "## A\n\n### B\n\n## C",
    },
    {
      name: "skipBlockQuoteがfalseで引用の中の見出しを含めると下位の見出しが2つあるとき指摘しない",
      options: { skipBlockQuote: false },
      text: "# A\n\n## B\n\n> ## 引用の見出し",
    },
  ])("[positive] $name", async ({ text, options }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual([]);
  });

  it.each([
    {
      name: "H2の下位の見出しが1つだけのとき下位の見出し全体を指摘する",
      text: "# レート制限\n\n## 設計\n\n本文\n\n## 検討した代替案\n\n### スライディングウィンドウ方式\n\n本文",
      want: [
        {
          message: "7行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [32, 50],
        },
      ],
    },
    {
      name: "H1の下位の見出しが1つだけのとき指摘する",
      text: "# A\n\n## B\n\n本文",
      want: [
        {
          message: "1行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [5, 9],
        },
      ],
    },
    {
      name: "唯一の下位の見出しが文書の末尾にあるとき指摘する",
      text: "# A\n\n## B\n\n## C\n\n### D",
      want: [
        {
          message: "5行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [17, 22],
        },
      ],
    },
    {
      name: "下位の見出しが1つのH2と2つのH2が並ぶとき1つのH2の下位の見出しだけを指摘する",
      text: "# A\n\n## B\n\n### C\n\n## D\n\n### E\n\n### F",
      want: [
        {
          message: "3行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [11, 16],
        },
      ],
    },
    {
      name: "レベルを飛ばした下位の見出しが1つだけのとき指摘する",
      text: "# A\n\n## B\n\n#### C\n\n## D",
      want: [
        {
          message: "3行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [11, 17],
        },
      ],
    },
    {
      name: "配下で最も浅いレベルの見出しが1つだけのときその見出しを指摘する",
      text: "# A\n\n## B\n\n#### C\n\n### D\n\n## E",
      want: [
        {
          message: "3行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [19, 24],
        },
      ],
    },
    {
      name: "3つの階層で下位の見出しが1つだけのとき上位の見出しごとに1件ずつ指摘する",
      text: "# A\n\n## B\n\n### C\n\n#### D",
      want: [
        {
          message: "1行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [5, 9],
        },
        {
          message: "3行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [11, 16],
        },
        {
          message: "5行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [18, 24],
        },
      ],
    },
    {
      name: "上位の見出しがSetext形式のとき階層に数えて下位の見出しを指摘する",
      text: "A\n===\n\nB\n---\n\n本文\n\nC\n---\n\n### D\n",
      want: [
        {
          message: "9行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [25, 30],
        },
      ],
    },
    {
      name: "唯一の下位の見出しがSetext形式のとき下線を含む見出し全体を指摘する",
      text: "A\n===\n\nB\n---\n\n本文",
      want: [
        {
          message: "1行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [7, 12],
        },
      ],
    },
    {
      name: "改行がCRLFのときCRを含めた位置を指摘する",
      text: "# A\r\n\r\n## B\r\n\r\n本文\r\n",
      want: [
        {
          message: "1行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [7, 11],
        },
      ],
    },
    {
      name: "引用の中の見出しを除くと下位の見出しが1つだけのとき引用の外の見出しを指摘する",
      text: "# A\n\n## B\n\n> ## 引用の見出し",
      want: [
        {
          message: "1行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [5, 9],
        },
      ],
    },
    {
      name: "checkTopLevelHeadingがfalseで最上位でない見出しの下位の見出しが1つだけのとき指摘する",
      options: { checkTopLevelHeading: false },
      text: "# A\n\n## B\n\n### C",
      want: [
        {
          message: "3行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [11, 16],
        },
      ],
    },
    {
      name: "checkTopLevelHeadingがtrueで最上位のH2の下位の見出しが1つだけのとき指摘する",
      options: { checkTopLevelHeading: true },
      text: "## A\n\n### B\n\n## C",
      want: [
        {
          message: "1行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [6, 11],
        },
      ],
    },
    {
      name: "skipBlockQuoteがfalseで唯一の下位の見出しが引用の中にあるとき引用の記号を除いた見出しを指摘する",
      options: { skipBlockQuote: false },
      text: "# A\n\n## B\n\n> ### 引用の見出し\n\n## C",
      want: [
        {
          message: "3行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。",
          range: [13, 23],
        },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "オプションが未知のキーcheckTopLevelを含むときTypeErrorを投げる", options: { checkTopLevel: true } },
    { name: "checkTopLevelHeadingが真偽値でないときTypeErrorを投げる", options: { checkTopLevelHeading: "no" } },
    { name: "skipBlockQuoteが真偽値でないときTypeErrorを投げる", options: { skipBlockQuote: "yes" } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
