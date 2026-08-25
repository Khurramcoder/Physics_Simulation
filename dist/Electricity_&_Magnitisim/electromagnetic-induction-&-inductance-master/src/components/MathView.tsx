import React, { useMemo } from 'react';
import katex from 'katex';

interface MathViewProps {
  math?: string;
  block?: boolean;
  className?: string;
  children?: string;
}

export const MathView: React.FC<MathViewProps> = ({
  math,
  block = false,
  className = '',
  children,
}) => {
  const content = math || children || '';

  const renderedHtml = useMemo(() => {
    try {
      return katex.renderToString(content, {
        displayMode: block,
        throwOnError: false,
        output: 'htmlAndMathml',
      });
    } catch (err) {
      console.warn('KaTeX render error:', err);
      return `<span>${content}</span>`;
    }
  }, [content, block]);

  return (
    <span
      className={`inline-block ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};

// Component to parse text with embedded $...$ and $$...$$
export const FormattedPhysicsText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const elements = useMemo(() => {
    if (!text) return null;

    // Split by $$...$$ for block math first
    const blockParts = text.split(/\$\$([\s\S]*?)\$\$/g);
    const parsedNodes: React.ReactNode[] = [];

    blockParts.forEach((part, bIdx) => {
      if (bIdx % 2 === 1) {
        // Block math
        parsedNodes.push(
          <div key={`b-${bIdx}`} className="my-3 text-center overflow-x-auto py-1">
            <MathView math={part.trim()} block={true} />
          </div>
        );
      } else {
        // Inline math split by $...$
        const inlineParts = part.split(/\$([^$]+?)\$/g);
        inlineParts.forEach((inPart, iIdx) => {
          if (iIdx % 2 === 1) {
            parsedNodes.push(
              <MathView key={`i-${bIdx}-${iIdx}`} math={inPart.trim()} block={false} />
            );
          } else {
            parsedNodes.push(<span key={`t-${bIdx}-${iIdx}`}>{inPart}</span>);
          }
        });
      }
    });

    return parsedNodes;
  }, [text]);

  return <div className={`leading-relaxed ${className}`}>{elements}</div>;
};
