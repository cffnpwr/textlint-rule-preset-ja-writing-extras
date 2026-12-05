import type { TxtHeaderNode } from "@textlint/ast-node-types";
import type { TextlintRuleModule } from "@textlint/types";

import { createBlockQuoteDepth, validateOptions } from "@cffnpwr/textlint-rule-preset-ja-writing-extras-shared";
import { type } from "arktype";

const optionsSchema = type({
  "+": "reject",
  "checkTopLevelHeading?": "boolean",
  "skipBlockQuote?": "boolean",
  "severity?": "unknown",
});

export type Options = {
  checkTopLevelHeading?: boolean;
  skipBlockQuote?: boolean;
};

// optionsSchema（実行時バリデータ）と公開型Optionsの同期をコンパイル時に保証
type Expect<T extends true> = T;
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _AssertOptions = Expect<Equals<Options, Omit<typeof optionsSchema.infer, "severity">>>;

// レベルを飛ばした見出し（H2の下のH4）も子として扱うため、配下の範囲で最も浅いレベルの見出しを子とする判定
const childHeadersOf = (headers: readonly TxtHeaderNode[], index: number): TxtHeaderNode[] => {
  const parent = headers[index];
  if (parent === undefined) {
    return [];
  }
  const rest = headers.slice(index + 1);
  const end = rest.findIndex((header) => header.depth <= parent.depth);
  const descendants = end === -1 ? rest : rest.slice(0, end);
  const childDepth = Math.min(...descendants.map((header) => header.depth));
  return descendants.filter((header) => header.depth === childDepth);
};

const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator } = context;
  const checkTopLevelHeading = options.checkTopLevelHeading ?? true;
  const skipBlockQuote = options.skipBlockQuote ?? true;
  const blockQuote = createBlockQuoteDepth();
  const headers: TxtHeaderNode[] = [];

  const collectHeader = (node: TxtHeaderNode): void => {
    if (skipBlockQuote && blockQuote.isInside()) {
      return;
    }
    headers.push(node);
  };

  const reportSingleChildHeaders = (): void => {
    const topLevelDepth = Math.min(...headers.map((header) => header.depth));
    headers.forEach((parent, index) => {
      if (!checkTopLevelHeading && parent.depth === topLevelDepth) {
        return;
      }
      const [child, ...siblings] = childHeadersOf(headers, index);
      if (child === undefined || siblings.length > 0) {
        return;
      }
      report(
        child,
        new RuleError(
          `${parent.loc.start.line}行目の見出しの下位の見出しが、この見出しの1つだけです。下位の見出しを立てずに、上位の見出しの本文として書いてください。`,
          { padding: locator.range([0, child.range[1] - child.range[0]]) },
        ),
      );
    });
  };

  return {
    [Syntax.BlockQuote]: blockQuote.enter,
    [Syntax.BlockQuoteExit]: blockQuote.exit,
    [Syntax.Header]: collectHeader,
    [Syntax.DocumentExit]: reportSingleChildHeaders,
  };
};

export default rule;
