# ルール実装の共通パターン

`packages/no-dash/src/index.ts`と`packages/no-doubled-additive-conjunction/src/index.ts`が代表例。

## ルールの形

`TextlintRuleModule<Options>`を実装し、default exportする。
ハンドラーを返す前に`validateOptions`でオプションを検証する。

```ts
const rule: TextlintRuleModule<Options> = (context, options = {}) => {
  validateOptions(optionsSchema, options);
  const { Syntax, RuleError, report, locator } = context;
  // ...
  return {
    [Syntax.Paragraph](node) { /* ... */ },
  };
};

export default rule;
```

## オプションの検証と型の同期

`.textlintrc`由来のオプションは型が付かないため、arktypeのスキーマで実行時に検証する。

- `"+": "reject"`で未知のキーを拒否する。
- textlintがルールへ渡すため`"severity?": "unknown"`を許可する。
- ネストしたオブジェクトにも`"+": "reject"`を付ける。

公開する`Options`型は手で書き、スキーマとの一致をコンパイル時のアサーションで保証する。

```ts
type Expect<T extends true> = T;
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _AssertOptions = Expect<Equals<Options, Omit<typeof optionsSchema.infer, "severity">>>;
```

検証の失敗時は`packages/shared`の`validateOptions`が日本語の`TypeError`を投げる。
メッセージはarktypeの`path`から組み立てるため、英語の`summary`には依存しない。

## 引用ブロックのスキップ

`createBlockQuoteDepth()`でネスト深さを管理し、`isInside()`で引用配下かを判定する。
`skipBlockQuote`オプションを持たせ、既定値は`true`にする。

```ts
const blockQuote = createBlockQuoteDepth();
return {
  [Syntax.BlockQuote]: blockQuote.enter,
  [Syntax.BlockQuoteExit]: blockQuote.exit,
  [Syntax.Paragraph](node) {
    if (skipBlockQuote && blockQuote.isInside()) {
      return;
    }
    // ...
  },
};
```

## マークアップを除いた本文での判定

`toMaskedStringSource(node, extraMask?)`はCode・Html・Imageを同じ長さのダミー文字（`x`）へ置き換えた`StringSource`を返す。
これにより、インラインコードやコードブロックの内容を検出対象から外しつつ、隣接文字の判定では和字でない文字として扱える。

判定はマスク後のテキストで行い、報告位置は`source.originalIndexFromIndex(index)`で元の位置へ戻す。
`undefined`が返る場合は報告しない。

追加のマスクが要るときは`extraMask`を渡す。
`no-dash`はこれでオートリンク（`<https://…>`）のURLを隔離し、通常リンクの表示テキストは対象に残している。

## エラーの報告

```ts
report(node, new RuleError(message, { padding: locator.range([start, end]) }));
```

`start`・`end`はハンドラーが受け取ったノードの先頭からの相対位置。
文単位に分割してから判定する場合は、分割後のノードの`range[0]`と段落の`range[0]`の差を足して段落基準へ戻す。

メッセージは何が問題かと代わりの書き方の両方を含める。

## fixable ruleとsuggestions

`packages/no-arbitrary-line-break/src/index.ts`と`packages/sentence-per-line/src/index.ts`が代表例。

自動修正に対応するルールは`TextlintFixableRuleModule<Options>`（`{ linter, fixer }`）をdefault exportする。
検出ロジックは1つのreporter関数に保ち、`linter`・`fixer`の両方へ同じ関数を渡す。
`@textlint/kernel`の`linter-task.js`は`ruleDescriptor.linter`を、`fixer-task.js`は`fixableRuleDescriptor.fixer`を呼ぶため、この形で両方が同じ検出結果にもとづいて動く。

```ts
const reporter: TextlintRuleReporter<Options> = (context, options = {}) => {
  // ...
};

// 検出ロジックはlinter・fixerで共通のため、同じreporter関数を両方へ渡す
const rule: TextlintFixableRuleModule<Options> = { linter: reporter, fixer: reporter };

export default rule;
```

`fix`の`range`は`report`へ渡したノードの先頭からの相対位置で、`locator.range()`に渡す`padding`と同じ基準。

```ts
report(node, new RuleError(message, {
  padding: locator.range([start, end]),
  fix: fixer.replaceTextRange([start, end], replacement),
}));
```

修正結果が一意に定まらない場合や、文意に触れる修正は`fix`にせず`suggestions`に留める。
`suggestions`は`textlint --fix`では自動適用されず、エディタ上でユーザーが選択したときだけ適用される。
`suggestions`を返すルールのdefault exportは`TextlintRuleReporter`のままでよく、`{ linter, fixer }`にする必要はない。

`StringSource`（`toMaskedStringSource`）の`originalIndexFromIndex`は、マスク後テキストの位置を元テキストへ戻すためのものだが、マークアップの境界ではずれることがある。
`no-doubled-additive-conjunction`では、接続詞と直後の読点の間にマークアップが挟まる場合に`originalIndexFromIndex`が接続詞の終端ではなく読点側の位置を返してしまう不具合が実際にあった。
修正範囲のように「元テキストのどこを書き換えるか」を決める用途では、`originalIndexFromIndex`の結果をそのまま使わず、`getSource(node)`で得た元テキストと直接照合して確定する。

## 外部ライブラリとの型の境界

次のライブラリはtextlint 15系と異なる`@textlint/ast-node-types`を要求する。

- `sentence-splitter`
- `unist-util-map`
- `textlint-util-to-string`

構造は互換なので、境界に限って型アサーションで変換し、理由をコメントに書く。

`packages/shared`はarktypeの`Type`を直接importせず、呼び出し可能な最小の構造として受け取る。
パッケージ間で異なるarktypeインスタンスを跨いでも`instanceof`判定に依存しないため。

## テスト

`packages/no-chained-continuative/src/index.test.ts`が代表例。

`TextlintKernel`とMarkdownプラグインで実際にlintし、指摘の`message`と`range`を検証する。
lint用のヘルパーは、テキストとオプションを受け取り`{ message, range }`の配列を返す`lint`の1つにする。

```ts
type ReportedMessage = { message: string; range: readonly [number, number]; };

const kernel = new TextlintKernel();

const lint = async (text: string, options?: TextlintRuleOptions): Promise<readonly ReportedMessage[]> => {
  const result = await kernel.lintText(text, {
    ext: ".md",
    filePath: "test.md",
    plugins: [{ pluginId: "markdown", plugin: markdown }],
    rules: [{ ruleId: "<rule-name>", rule, options }],
  });
  return result.messages.map(({ message, range }) => ({ message, range }));
};
```

同じ検証を入力だけ変えて実行するケースは、オブジェクトの配列を渡した`it.each`にまとめる。

```ts
describe("<rule-name>", () => {
  it.each([
    {
      name: "1文の連用中止が1回であるとき指摘しない",
      text: "CLIはファイルを読み込み、形式を変換する。",
      want: [],
    },
    {
      name: "maxが2で1文の連用中止が3回のとき3回目の位置を指摘する",
      options: { max: 2 },
      text: "読み込み、変換し、検証し、保存する。",
      want: [
        {
          message: "1文の中で連用中止（動詞・助動詞の連用形＋読点）が3回使われています。2回までにしてください。文を分けるか、接続助詞・接続詞を使って節の関係を示してください。",
          range: [11, 12],
        },
      ],
    },
  ])("[positive] $name", async ({ text, options, want }) => {
    const messages = await lint(text, options);

    expect(messages).toEqual(want);
  });

  it.each([
    { name: "maxが負の値であるときTypeErrorを投げる", options: { max: -1 } },
  ])("[negative] $name", async ({ options }) => {
    await expect(lint("本文", options)).rejects.toThrow(TypeError);
  });
});
```

- `describe`はルールごとに1つ置き、オプションの条件はテスト名に書く。
- テスト名は`[positive]`または`[negative]`に続けて、条件と期待結果を「AがBのときCになる」の形で書く。
- `[positive]`はルールが正常に動作するケース（指摘しない・指摘する）に、`[negative]`はオプションの検証エラーに付ける。
- `it.each`のタイトルは`"[positive] $name"`の形にし、条件と期待結果の全文を各行の`name`に書く。
- bun 1.4.4は`$name`の直後に日本語が続くと`$name`を置換しないため、`$name`の後ろに文字を続けない。
- 期待値は`{ message, range }`の配列全体を1つ組み立て、`toEqual`で1回だけ比較する。
- 指摘しないケースは`toEqual([])`で検証する。
- 期待する`message`は各ケースに文字列でそのまま書く。
- 期待する`range`は入力のテキストの文字位置を数えて書き、実装の出力を写さない。
- オプションの検証のテストは、不正なオプションを`lint`へ渡し、`rejects.toThrow(TypeError)`で検証する。
- 不正な値には、`validateOptions`の呼び出しを削除しても後続の処理が`TypeError`を投げない値を選ぶ。
- オブジェクト以外のオプションの拒否は`packages/shared`の`validateOptions`のテストで検証するため、ルールごとには書かない。
- テストの本体はActとAssertを空行で区切り、コメントは原則書かない。
- fixのテストは`kernel.fixText(text, options)`を呼び、戻り値の`output`で修正後テキストを検証する。
- suggestionsのテストは`lint`が返す要素に`suggestions`（`id`・`message`・`fix`）を加え、同じ配列で比較する。
- suggestionsは`fixText`では適用されないため、`fixText`の`output`が入力から変わらないことも合わせて確認する。

Markdownの構文（強調・リンク・テーブル・見出し・引用・コードブロック）、CRLF改行、サロゲートペアの境界は取りこぼしやすいので、ルールの性質に応じてテストを置く。
