import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
  id?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  latex,
  display = false,
  className = '',
  id,
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        output: 'htmlAndMathml',
      });
    } catch {
      return `<span class="text-rose-400 font-mono">${latex}</span>`;
    }
  }, [latex, display]);

  return (
    <span
      id={id}
      className={`inline-block ${display ? 'my-1 block text-center' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
