// src/utils/latex.validator.ts

/**
 * LatexValidator checks for syntax completeness in LaTeX math blocks,
 * including balanced braces/brackets and complete inline/block math tags.
 */
export class LatexValidator {
  
  /**
   * Validate if a given text string has syntactically correct LaTeX math expressions.
   * Returns an object indicating success, and lists of errors if any issues are found.
   */
  public static validate(text: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // 1. Check double dollar sign blocks: $$ formula $$
    const doubleDollarCount = (text.match(/\$\$/g) || []).length;
    if (doubleDollarCount % 2 !== 0) {
      errors.push('Unbalanced block math delimiters ($$).');
    }

    // 2. Check single dollar sign blocks: $ formula $
    // We should ignore occurrences inside double dollars first
    const cleanText = text.replace(/\$\$.*?\$\$/gs, '');
    const singleDollarCount = (cleanText.match(/\$/g) || []).length;
    if (singleDollarCount % 2 !== 0) {
      errors.push('Unbalanced inline math delimiters ($).');
    }

    // 3. Check brace matching inside LaTeX commands (e.g., \frac{num}{den})
    const curlyBracesStack: number[] = [];
    const bracketsStack: number[] = [];

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '{') {
        curlyBracesStack.push(i);
      } else if (char === '}') {
        if (curlyBracesStack.length === 0) {
          errors.push(`Unmatched closing brace '}' at position ${i}.`);
        } else {
          curlyBracesStack.pop();
        }
      } else if (char === '[') {
        bracketsStack.push(i);
      } else if (char === ']') {
        if (bracketsStack.length === 0) {
          errors.push(`Unmatched closing bracket ']' at position ${i}.`);
        } else {
          bracketsStack.pop();
        }
      }
    }

    if (curlyBracesStack.length > 0) {
      errors.push(`Unmatched opening brace(s) '{' at positions: ${curlyBracesStack.join(', ')}.`);
    }
    if (bracketsStack.length > 0) {
      errors.push(`Unmatched opening bracket(s) '[' at positions: ${bracketsStack.join(', ')}.`);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
