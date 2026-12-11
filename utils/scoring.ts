/**
 * Password scoring utilities.
 * Calculates strength score based on length, variety, and patterns.
 */

import { analyzePatterns, calculatePatternPenalty, PatternMatch } from './patterns';
import { SCORE_THRESHOLDS, STRENGTH_LABELS } from './constants';
import { getCharacterCount, getCharacters } from './characters';

export interface CharacterAnalysis {
  hasLetter: boolean;
  hasUncasedLetter: boolean;
  hasLowercase: boolean;
  hasUppercase: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
  uniqueChars: number;
  length: number;
}

export interface StrengthResult {
  score: number;
  label: string;
  color: string;
  characterAnalysis: CharacterAnalysis;
  patterns: PatternMatch[];
  crackTimeCategory: string;
  suggestions: string[];
  betterChoice?: string; // Suggested improved password
  breachCheck?: {
    isBreached: boolean;
    count: number;
    loading?: boolean;
    error?: string;
  };
}

/**
 * Analyze character composition of password
 */
export function analyzeCharacters(password: string): CharacterAnalysis {
  const characters = getCharacters(password);
  const letters = Array.from(password).filter((character) => /\p{L}/u.test(character));

  return {
    hasLetter: letters.length > 0,
    hasUncasedLetter: letters.some((letter) => !/[\p{Ll}\p{Lu}\p{Lt}]/u.test(letter)),
    hasLowercase: /\p{Ll}/u.test(password),
    hasUppercase: /[\p{Lu}\p{Lt}]/u.test(password),
    hasNumbers: /\p{Nd}/u.test(password),
    hasSymbols: characters.some((character) => /[^\p{L}\p{M}\p{Nd}]/u.test(character)),
    uniqueChars: new Set(characters.map((character) => character.toLowerCase())).size,
    length: characters.length,
  };
}

/**
 * Calculate length score (up to 70 points)
 * Length is the most critical factor - CyLab research shows it's more important than complexity
 * Adjusted to be more generous for 8+ char passwords
 */
function calculateLengthScore(length: number): number {
  if (length === 0) return 0;
  if (length < 8) {
    // Below 8 chars: very weak, scale from 0-15
    return Math.floor((length / 8) * 15);
  }
  if (length < 10) {
    // 8-9 chars: baseline acceptable, score 20-30
    return 20 + Math.floor(((length - 8) / 2) * 10);
  }
  if (length < 12) {
    // 10-11 chars: decent, score 30-40
    return 30 + Math.floor(((length - 10) / 2) * 10);
  }
  if (length < 14) {
    // 12-13 chars: good, score 45-55
    return 45 + Math.floor(((length - 12) / 2) * 10);
  }
  if (length < 16) {
    // 14-15 chars: strong, score 55-60
    return 55 + Math.floor(((length - 14) / 2) * 5);
  }
  if (length < 20) {
    // 16-19 chars: very strong, score 60-70
    return 60 + Math.floor(((length - 16) / 4) * 10);
  }
  // 20+ chars: excellent, scale from 70-75
  return Math.min(75, 70 + Math.floor(((length - 20) / 5) * 5));
}

/**
 * Calculate variety score (up to 20 points)
 * CyLab research shows variety matters, but less than length
 * Unpredictable placement of character types is key
 */
function calculateVarietyScore(analysis: CharacterAnalysis): number {
  let score = 0;

  // Count character classes
  let characterClasses = 0;
  if (analysis.hasLowercase) characterClasses++;
  if (analysis.hasUppercase) characterClasses++;
  if (analysis.hasUncasedLetter && !analysis.hasLowercase && !analysis.hasUppercase) characterClasses++;
  if (analysis.hasNumbers) characterClasses++;
  if (analysis.hasSymbols) characterClasses++;

  // Award points based on character class diversity (more generous)
  if (characterClasses >= 2) score += 5;  // Mixed case or letters+numbers
  if (characterClasses >= 3) score += 5;  // Three types
  if (characterClasses >= 4) score += 5;  // All four types

  // Bonus for high unique character ratio (indicates less repetition)
  if (analysis.length > 0) {
    const uniqueRatio = analysis.uniqueChars / analysis.length;
    if (uniqueRatio > 0.8) score += 3;
    else if (uniqueRatio > 0.6) score += 2;
  }

  return Math.min(score, 20);
}

/**
 * Calculate bonus points (up to 20)
 * For extra-long passwords or passphrases
 */
function calculateBonusScore(password: string, analysis: CharacterAnalysis): number {
  let bonus = 0;

  // Extra length bonus for very long passwords
  if (analysis.length >= 20) bonus += 5;
  if (analysis.length >= 25) bonus += 5;
  if (analysis.length >= 30) bonus += 5;

  // Passphrase detection: multiple words separated by spaces or hyphens
  const words = password.split(/[\s\-_]+/).filter(word => getCharacterCount(word) >= 3);
  if (words.length >= 3) bonus += 5;
  if (words.length >= 4) bonus += 3;

  return Math.min(bonus, 20);
}

/**
 * Get strength label based on score
 */
function getStrengthLabel(score: number): string {
  if (score < SCORE_THRESHOLDS.VERY_WEAK) return STRENGTH_LABELS[0];
  if (score < SCORE_THRESHOLDS.WEAK) return STRENGTH_LABELS[1];
  if (score < SCORE_THRESHOLDS.OK) return STRENGTH_LABELS[2];
  if (score < SCORE_THRESHOLDS.STRONG) return STRENGTH_LABELS[3];
  return STRENGTH_LABELS[4];
}

/**
 * Get color for strength level
 */
function getStrengthColor(score: number): string {
  if (score < SCORE_THRESHOLDS.VERY_WEAK) return 'strength-veryWeak';
  if (score < SCORE_THRESHOLDS.WEAK) return 'strength-weak';
  if (score < SCORE_THRESHOLDS.OK) return 'strength-ok';
  if (score < SCORE_THRESHOLDS.STRONG) return 'strength-strong';
  return 'strength-veryStrong';
}

/**
 * Estimate crack time category
 * This is a rough educational estimate, not precise
 */
function estimateCrackTime(score: number): string {
  // Very rough estimates for educational purposes
  if (score < 15) return 'فورًا';
  if (score < 25) return 'من ثوانٍ إلى دقائق';
  if (score < 40) return 'من دقائق إلى ساعات';
  if (score < 55) return 'من ساعات إلى أيام';
  if (score < 70) return 'من أيام إلى أسابيع';
  if (score < 85) return 'من أشهر إلى سنوات';
  return 'سنوات كثيرة';
}

/**
 * Generate prioritized suggestions based on weaknesses
 * Show all relevant feedback (no arbitrary limits)
 */
function generateSuggestions(
  analysis: CharacterAnalysis,
  patterns: PatternMatch[],
  score: number
): string[] {
  const suggestions: string[] = [];

  // Priority 1: Critical patterns (common passwords, keyboard patterns, dictionary words)
  const criticalPatterns = patterns.filter(p =>
    p.type === 'common' ||
    p.type === 'common-base' ||
    p.type.startsWith('dictionary-') ||
    p.type === 'keyboard' ||
    p.type === 'season-year' ||
    p.type === 'month-year' ||
    p.type === 'leet' ||
    p.type === 'leet-word'
  );

  for (const pattern of criticalPatterns) {
    if (pattern.type === 'common') {
      suggestions.push("تظهر هذه الكلمة في قوائم كلمات المرور الشائعة المستخدمة في هجوم القاموس.");
    } else if (pattern.type === 'common-base') {
      suggestions.push("إضافة بضعة محارف إلى كلمة شائعة لا تجعلها صعبة التخمين.");
    } else if (pattern.type === 'dictionary-name') {
      suggestions.push('تجنّب الأسماء والمعلومات التي يعرفها الآخرون عنك.');
    } else if (pattern.type.startsWith('dictionary-')) {
      suggestions.push('تجنّب الكلمات المألوفة أو العبارات المتوقعة. جرّب كلمات غير مترابطة.');
    } else if (pattern.type === 'keyboard') {
      suggestions.push("تجنّب ضغط مفاتيح متجاورة على لوحة المفاتيح.");
    } else if (pattern.type === 'season-year' || pattern.type === 'month-year') {
      suggestions.push("من السهل تخمين اسم شهر أو فصل متبوع بسنة.");
    } else if (pattern.type === 'leet') {
      suggestions.push("استبدال الحروف برموز تشبهها طريقة شائعة يسهل توقعها.");
    } else if (pattern.type === 'leet-word') {
      suggestions.push("تبقى الكلمة الشائعة سهلة التخمين عند استبدال بعض حروفها.");
    }
  }

  // Priority 2: Repeated characters (they add length but not strength)
  const repeatPatterns = patterns.filter(p =>
    p.type === 'repeated' ||
    p.type === 'repeated-minor' ||
    p.type === 'repeated-excessive'
  );

  for (const pattern of repeatPatterns) {
    if (pattern.type === 'repeated' || pattern.type === 'repeated-excessive') {
      suggestions.push("يزيد التكرار الطول من دون أن يصعّب التخمين كثيرًا.");
    } else if (pattern.type === 'repeated-minor') {
      suggestions.push("ظهرت محارف متكررة. جرّب تنويعها.");
    }
  }

  // Priority 3: Length (most important positive factor) - CyLab style messages
  if (analysis.length < 8) {
    suggestions.push(`جرّب أكثر من ${analysis.length} محارف. يمكنك البدء بعبارة مرور.`);
  } else if (analysis.length < 12) {
    suggestions.push("جرّب 12 محرفًا أو أكثر. الطول مهم لقوة كلمة المرور.");
  } else if (analysis.length < 16) {
    suggestions.push("جرّب 16 محرفًا أو أكثر للحسابات المهمة.");
  }

  // Priority 4: Other patterns
  const otherPatterns = patterns.filter(p =>
    p.type === 'sequential' ||
    p.type === 'sequential-minor' ||
    p.type === 'year-recent' ||
    p.type === 'year' ||
    p.type === 'date' ||
    p.type === 'keyboard-partial'
  );

  for (const pattern of otherPatterns) {
    if (pattern.type === 'sequential' || pattern.type === 'sequential-minor') {
      suggestions.push("يسهل توقع الحروف أو الأرقام المتتالية. جرّب ترتيبًا غير متوقع.");
    } else if (pattern.type === 'year-recent') {
      suggestions.push("من السهل توقع سنوات قريبة مثل 2025.");
    } else if (pattern.type === 'year') {
      suggestions.push("تجنّب تواريخ الميلاد والسنوات ذات الصلة بك.");
    } else if (pattern.type === 'date') {
      suggestions.push("من السهل تخمين الأرقام المكتوبة على شكل تاريخ.");
    } else if (pattern.type === 'keyboard-partial') {
      suggestions.push("حتى جزء من صف لوحة المفاتيح قد يسهل تخمينه.");
    }
  }

  // Priority 5: Character variety - CyLab style messages
  if (patterns.length === 0 || score > 40) {
    if (!analysis.hasSymbols && analysis.length >= 12 && score < 75) {
      suggestions.push("يمكنك تجربة رمز مثل علامة التعجب مع الحفاظ على الطول.");
    }
    if (!analysis.hasNumbers && analysis.length >= 12 && score < 75) {
      suggestions.push("يمكنك تجربة رقم بعيد عن التواريخ والتسلسلات الشائعة.");
    }
    if (!analysis.hasUncasedLetter && !analysis.hasUppercase && analysis.hasLowercase) {
      suggestions.push("إذا كنت تكتب بالإنجليزية، جرّب حرفًا كبيرًا في موضع غير متوقع.");
    }
    if (!analysis.hasUncasedLetter && !analysis.hasLowercase && analysis.hasUppercase) {
      suggestions.push("إذا كنت تكتب بالإنجليزية، جرّب حرفًا صغيرًا في موضع غير متوقع.");
    }
  }

  // If password is very strong, show positive reinforcement and best practices
  if (score >= 75 && patterns.length === 0) {
    suggestions.push("نتيجة قوية. استخدم كلمة مختلفة لكل حساب.");
    suggestions.push("استخدم مدير كلمات المرور لتوليد كلمات فريدة وحفظها.");
    suggestions.push("فعّل التحقق بخطوتين (2FA) لإضافة طبقة حماية.");
  } else if (score >= 60 && suggestions.length === 0) {
    suggestions.push("نتيجة جيدة. جرّب عبارة أطول للحسابات المهمة.");
    suggestions.push("استخدم كلمة مختلفة لكل حساب.");
    suggestions.push("فعّل التحقق بخطوتين (2FA) عندما يكون متاحًا.");
  }

  return suggestions;
}

/**
 * Generate a "better choice" password by fixing identified issues
 * CyLab approach: insert digits/symbols into the middle, not just at ends
 * For any password scoring below 60, generate a suggestion that scores above 60
 */
function generateBetterChoice(
  password: string,
  patterns: PatternMatch[],
  analysis: CharacterAnalysis,
  currentScore: number
): string | undefined {
  if (analysis.length < 2 || currentScore >= 60) return undefined;

  // Offer an independent example without splitting non-ASCII graphemes.
  if (/[^\x00-\x7F]/.test(password)) return 'نافذة-بلّور-مذنب-جزيرة';

  let improved = password;

  // Step 1: If digits are at the end, move them into the middle
  const hasDigitsAtEnd = patterns.some(p => p.type === 'digits-at-end');
  if (hasDigitsAtEnd) {
    const endDigitsMatch = improved.match(/^(.+?)(\d+)$/);
    if (endDigitsMatch) {
      const [, base, digits] = endDigitsMatch;
      const insertPos = Math.min(Math.ceil(base.length / 4), 3);
      improved = base.slice(0, insertPos) + digits + base.slice(insertPos);
    }
  }

  // Step 2: Ensure minimum length of 12+ characters for good score
  // Add random word segments if too short
  const targetLength = 16;
  if (improved.length < targetLength) {
    const additions = ['Kx', 'Qz', 'Jv', 'Pw', 'Ry'];
    const additionIndex = password.length % additions.length;
    // Insert in the middle to avoid end patterns
    const midpoint = Math.floor(improved.length / 2);
    while (improved.length < targetLength) {
      const toAdd = additions[(additionIndex + improved.length) % additions.length];
      improved = improved.slice(0, midpoint) + toAdd + improved.slice(midpoint);
    }
  }

  // Step 3: Ensure has uppercase (capitalize middle letter if needed)
  if (!/[A-Z]/.test(improved)) {
    const midIdx = Math.floor(improved.length / 2);
    const chars = improved.split('');
    // Find a lowercase letter near the middle to capitalize
    for (let i = midIdx; i < chars.length; i++) {
      if (/[a-z]/.test(chars[i])) {
        chars[i] = chars[i].toUpperCase();
        break;
      }
    }
    improved = chars.join('');
  }

  // Step 4: Ensure has lowercase
  if (!/[a-z]/.test(improved)) {
    const midIdx = Math.floor(improved.length / 2);
    const chars = improved.split('');
    for (let i = midIdx; i < chars.length; i++) {
      if (/[A-Z]/.test(chars[i])) {
        chars[i] = chars[i].toLowerCase();
        break;
      }
    }
    improved = chars.join('');
  }

  // Step 5: Ensure has digits in the middle (not at end)
  if (!/\d/.test(improved)) {
    const insertPos = Math.floor(improved.length / 3);
    improved = improved.slice(0, insertPos) + '7' + improved.slice(insertPos);
  }

  // Step 6: Ensure has symbols in the middle
  if (!/[^a-zA-Z0-9]/.test(improved)) {
    const insertPos = Math.floor(improved.length * 2 / 3);
    improved = improved.slice(0, insertPos) + '$' + improved.slice(insertPos);
  }

  // Final check: Make sure it's different from original
  if (improved === password) {
    // Force a change by inserting characters
    const midpoint = Math.floor(improved.length / 2);
    improved = improved.slice(0, midpoint) + '7$Kx' + improved.slice(midpoint);
  }

  return improved;
}

/**
 * Calculate overall password strength
 */
export function calculateStrength(password: string): StrengthResult {
  // Empty password
  if (!password) {
    return {
      score: 0,
      label: 'أدخل كلمة مرور تجريبية',
      color: 'gray',
      characterAnalysis: {
        hasLetter: false,
        hasUncasedLetter: false,
        hasLowercase: false,
        hasUppercase: false,
        hasNumbers: false,
        hasSymbols: false,
        uniqueChars: 0,
        length: 0,
      },
      patterns: [],
      crackTimeCategory: '-',
      suggestions: ['اكتب كلمة مرور خيالية لتظهر نتيجتها.'],
    };
  }

  // Analyze the password
  const analysis = analyzeCharacters(password);
  const patterns = analyzePatterns(password);
  const patternPenalty = calculatePatternPenalty(patterns);

  // Calculate component scores
  const lengthScore = calculateLengthScore(analysis.length);
  const varietyScore = calculateVarietyScore(analysis);
  const bonusScore = calculateBonusScore(password, analysis);

  // Calculate final score
  let score = lengthScore + varietyScore + bonusScore - patternPenalty;

  // Clamp score between 0-100
  score = Math.max(0, Math.min(100, score));

  // Generate results
  const betterChoice = generateBetterChoice(password, patterns, analysis, score);

  return {
    score,
    label: getStrengthLabel(score),
    color: getStrengthColor(score),
    characterAnalysis: analysis,
    patterns,
    crackTimeCategory: estimateCrackTime(score),
    suggestions: generateSuggestions(analysis, patterns, score),
    betterChoice,
  };
}

export function getImprovedExample(result: StrengthResult) {
  if (!result.betterChoice) return undefined;
  const score = calculateStrength(result.betterChoice).score;
  if (score <= result.score) return undefined;
  return { password: result.betterChoice, score };
}
