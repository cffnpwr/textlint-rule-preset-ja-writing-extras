import type { TextlintRuleModule } from "@textlint/types";

import noArbitraryLineBreak from "@cffnpwr/textlint-rule-no-arbitrary-line-break";
import noChainedContinuative from "@cffnpwr/textlint-rule-no-chained-continuative";
import noDash from "@cffnpwr/textlint-rule-no-dash";
import noDoubledAdditiveConjunction from "@cffnpwr/textlint-rule-no-doubled-additive-conjunction";
import noEmoji from "@cffnpwr/textlint-rule-no-emoji";
import noMixedSentenceStyle from "@cffnpwr/textlint-rule-no-mixed-sentence-style";
import noNumberedHeading from "@cffnpwr/textlint-rule-no-numbered-heading";
import noSingleChildHeading from "@cffnpwr/textlint-rule-no-single-child-heading";
import noSuccessiveNoParticle from "@cffnpwr/textlint-rule-no-successive-no-particle";
import noSuccessiveSentenceEnding from "@cffnpwr/textlint-rule-no-successive-sentence-ending";
import nominalListItem from "@cffnpwr/textlint-rule-nominal-list-item";
import sentencePerLine from "@cffnpwr/textlint-rule-sentence-per-line";

const preset: {
  rules: Record<string, TextlintRuleModule>;
  rulesConfig: Record<string, boolean>;
} = {
  rules: {
    "no-dash": noDash,
    "sentence-per-line": sentencePerLine,
    "no-arbitrary-line-break": noArbitraryLineBreak,
    "no-doubled-additive-conjunction": noDoubledAdditiveConjunction,
    "no-successive-sentence-ending": noSuccessiveSentenceEnding,
    "no-chained-continuative": noChainedContinuative,
    "no-successive-no-particle": noSuccessiveNoParticle,
    "no-mixed-sentence-style": noMixedSentenceStyle,
    "nominal-list-item": nominalListItem,
    "no-numbered-heading": noNumberedHeading,
    "no-single-child-heading": noSingleChildHeading,
    "no-emoji": noEmoji,
  },
  rulesConfig: {
    "no-dash": true,
    "sentence-per-line": true,
    "no-arbitrary-line-break": true,
    "no-doubled-additive-conjunction": true,
    "no-successive-sentence-ending": true,
    "no-chained-continuative": true,
    "no-successive-no-particle": true,
    "no-mixed-sentence-style": true,
    "nominal-list-item": true,
    "no-numbered-heading": true,
    "no-single-child-heading": true,
    "no-emoji": true,
  },
};

export default preset;
