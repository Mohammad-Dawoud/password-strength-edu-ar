const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : undefined;

export function getCharacters(value: string): string[] {
  return segmenter
    ? Array.from(segmenter.segment(value), ({ segment }) => segment)
    : Array.from(value);
}

export function getCharacterCount(value: string): number {
  return getCharacters(value).length;
}

// Only fold digits for analysis. The original input never changes.
export function foldArabicDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (digit) => String(
    digit.charCodeAt(0) - (digit <= '٩' ? 0x0660 : 0x06f0),
  ));
}
