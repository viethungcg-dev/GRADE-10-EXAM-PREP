import React from 'react';
import { parseSafeUnderlineTokens } from '../utils/scoringAnalytics';

interface RichTextProps {
  text: string;
  activeBlankNumber?: number;
}

export const RichQuestionText: React.FC<RichTextProps> = ({ text }) => {
  const tokens = parseSafeUnderlineTokens(text);
  return (
    <span>
      {tokens.map((seg, idx) =>
        seg.underlined ? (
          <span
            key={idx}
            className="underline decoration-2 decoration-[#102343] underline-offset-4 font-bold text-[#102343]"
          >
            {seg.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </span>
  );
};

export const PassageTextRenderer: React.FC<RichTextProps> = ({ text, activeBlankNumber }) => {
  const paragraphs = text.split(/\n{2,}/);
  const blankRegex = /(\[\d+\]\s*_{2,}|\[\d+\])/g;

  return (
    <div className="space-y-4 text-[15px] leading-7 text-slate-800">
      {paragraphs.map((para, pIdx) => {
        const parts = para.split(blankRegex);
        return (
          <p key={pIdx}>
            {parts.map((part, idx) => {
              const match = part.match(/^\[(\d+)\]/);
              if (match) {
                const num = Number(match[1]);
                const isActive = activeBlankNumber === num;
                return (
                  <span
                    key={idx}
                    className={`inline-block mx-0.5 px-1.5 py-0.5 rounded font-mono text-sm font-semibold tabular-nums transition-colors ${
                      isActive
                        ? 'bg-[#102343] text-white'
                        : 'bg-slate-200/80 text-[#102343]'
                    }`}
                  >
                    {part}
                  </span>
                );
              }
              return <React.Fragment key={idx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
};
