'use client';

import { useState, useMemo, useCallback } from 'react';
import { CHALLENGE_PASSWORDS_POOL } from '@/utils/constants';
import { getCharacterCount } from '@/utils/characters';
import { calculateStrength } from '@/utils/scoring';
import { randomIndex, shuffled } from '@/utils/random';
import Icon from './Icon';

interface ChallengeGameProps {
  presenterMode: boolean;
  highContrast: boolean;
}

interface ChallengePassword {
  password: string;
  score: number;
  explanation: string;
}

interface RankedPassword extends ChallengePassword {
  actualRank: number;
  tiedRanks: number[]; // All valid ranks for this score (for ties)
}

function selectRound() {
  const languageGroups = [
    CHALLENGE_PASSWORDS_POOL.filter(({ password }) => !/\p{Script=Arabic}/u.test(password)),
    CHALLENGE_PASSWORDS_POOL.filter(({ password }) => /\p{Script=Arabic}/u.test(password) && !/[a-z]/i.test(password)),
    CHALLENGE_PASSWORDS_POOL.filter(({ password }) => /\p{Script=Arabic}/u.test(password) && /[a-z]/i.test(password)),
  ];
  const selected = languageGroups.map((group) => group[randomIndex(group.length)]);
  const remaining = CHALLENGE_PASSWORDS_POOL.filter((example) => !selected.includes(example));
  return [...selected, remaining[randomIndex(remaining.length)]];
}

/**
 * Interactive challenge game where audience ranks passwords by strength.
 * Randomly selects 4 passwords from a pool each round.
 */
export default function ChallengeGame({
  presenterMode,
  highContrast,
}: ChallengeGameProps) {
  const [revealed, setRevealed] = useState(false);
  const [session, setSession] = useState({ played: 0, correct: 0 });
  const [selectedRanks, setSelectedRanks] = useState<{ [key: number]: number }>({});
  const [roundKey, setRoundKey] = useState(0); // Used to trigger new random selection

  const textClasses = highContrast ? 'text-white' : 'lab-text';
  const mutedClasses = highContrast ? 'text-gray-300' : 'lab-muted';

  // Randomly select 4 passwords and sort by score for ranking
  // Handle ties: passwords with same score share the same valid rank range
  const rankedPasswords: RankedPassword[] = useMemo(() => {
    const selected = selectRound().map((example) => ({
      ...example,
      score: calculateStrength(example.password).score,
    }));
    const sorted = [...selected].sort((a, b) => {
      // Primary: score (higher is better)
      if (b.score !== a.score) return b.score - a.score;
      // Secondary: length (longer passwords are generally stronger)
      const lengthDifference = getCharacterCount(b.password) - getCharacterCount(a.password);
      if (lengthDifference !== 0) return lengthDifference;
      // Tertiary: alphabetical for consistent ordering
      return a.password.localeCompare(b.password);
    });
    
    // Assign ranks with tie handling
    // Group passwords by score to find ties
    const result: RankedPassword[] = [];
    let currentRank = 1;
    
    for (let i = 0; i < sorted.length; i++) {
      // Find all passwords with the same score (tie group)
      const tiedIndices: number[] = [i];
      let j = i + 1;
      while (j < sorted.length && sorted[j].score === sorted[i].score) {
        tiedIndices.push(j);
        j++;
      }
      
      // All tied passwords share the same valid rank range
      const tiedRanks = tiedIndices.map((_, idx) => currentRank + idx);
      
      // Add current password with tie info
      result.push({
        ...sorted[i],
        actualRank: currentRank,
        tiedRanks: tiedRanks,
      });
      
      // Skip to next non-tied password if we're not already past them
      if (i < j - 1) {
        // Process remaining tied passwords
        for (let k = i + 1; k < j; k++) {
          result.push({
            ...sorted[k],
            actualRank: currentRank + (k - i),
            tiedRanks: tiedRanks,
          });
        }
        i = j - 1; // Skip processed tied passwords
      }
      
      currentRank = result.length + 1;
    }
    
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey]);

  // Shuffled order for display (randomize so strongest isn't always first)
  const displayOrder = useMemo(() => shuffled(rankedPasswords), [rankedPasswords]);

  const handleRankSelect = (passwordIndex: number, rank: number) => {
    if (revealed) return;

    // Remove this rank from any other password
    const newRanks = { ...selectedRanks };
    Object.keys(newRanks).forEach((key) => {
      if (newRanks[parseInt(key)] === rank) {
        delete newRanks[parseInt(key)];
      }
    });

    // Assign rank to this password
    newRanks[passwordIndex] = rank;
    setSelectedRanks(newRanks);
  };

  const correctCount = displayOrder.filter((example, index) => example.tiedRanks.includes(selectedRanks[index])).length;

  const revealRound = () => {
    setSession((previous) => ({ played: previous.played + 1, correct: previous.correct + correctCount }));
    setRevealed(true);
  };

  const resetGame = useCallback(() => {
    setRevealed(false);
    setSelectedRanks({});
    setRoundKey((prev) => prev + 1); // Trigger new random selection
  }, []);

  const cardClasses = `
    p-4 rounded-lg transition-all
    ${highContrast
      ? 'bg-gray-800 border-2 border-gray-600'
      : 'lab-challenge-card'}
  `;

  const buttonClasses = (active: boolean, correct?: boolean) => `
    w-10 h-10 shrink-0 rounded-full font-bold transition-all
    ${presenterMode ? 'text-lg' : 'text-sm'}
    ${revealed && correct !== undefined
      ? correct
        ? 'bg-green-500 text-white'
        : 'bg-red-500 text-white'
      : active
        ? highContrast
          ? 'bg-blue-500 text-white'
          : 'lab-primary'
        : highContrast
          ? 'bg-gray-700 text-white hover:bg-gray-600'
          : 'lab-surface'}
  `;

  // Find the strongest password for the takeaway message
  const strongestPasswords = rankedPasswords.filter((pw) => pw.tiedRanks.includes(1));

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2
          className={`font-bold mb-2 ${textClasses} ${
            presenterMode ? 'text-presenter-xl' : 'text-2xl'
          }`}
        >
          تحدي كلمات المرور
        </h2>
        <p className={`${mutedClasses} ${presenterMode ? 'text-presenter-sm' : 'text-base'}`}>
          أيّها أقوى؟ رتّب الأمثلة من 1 للأقوى إلى 4 للأضعف.
        </p>
      </div>

      <div className={`challenge-summary lab-surface ${revealed && correctCount === 4 ? 'challenge-success' : ''}`} aria-live="polite">
        {!revealed && <span>الجولة {roundKey + 1}</span>}
        {revealed && <strong>نتيجة الجولة: {correctCount} من 4</strong>}
        <span>الجولات المكتملة: {session.played}</span>
        <span>الإجابات الصحيحة في الجلسة: {session.correct}</span>
      </div>

      {/* Password cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
        {displayOrder.map((pw, index) => (
          <div
            key={`${roundKey}-${index}`}
            className={`${cardClasses} ${
              revealed
                ? pw.tiedRanks.includes(1)
                  ? highContrast
                    ? 'border-green-500 bg-green-900/30'
                    : 'lab-winning-card'
                  : ''
                : ''
            }`}
          >
            {/* Password display */}
            <p
              className={`font-mono mb-3 break-all ${textClasses} ${
                presenterMode ? 'text-presenter-base' : 'text-lg'
              }`}
            >
              <bdi dir="auto">{pw.password}</bdi>
            </p>

            {/* Rank buttons */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`${mutedClasses} ${presenterMode ? 'text-sm' : 'text-xs'} me-2`}>
                ترتيبك: {selectedRanks[index] ?? "—"}
              </span>
              {[1, 2, 3, 4].map((rank) => {
                const isSelected = selectedRanks[index] === rank;
                // Use tiedRanks to check if selected rank is valid for this password
                const isCorrect = revealed && isSelected && pw.tiedRanks.includes(rank);
                const isWrong = revealed && isSelected && !pw.tiedRanks.includes(rank);

                return (
                  <button
                    key={rank}
                    onClick={() => handleRankSelect(index, rank)}
                    disabled={revealed}
                    className={buttonClasses(
                      isSelected,
                      revealed ? (isCorrect ? true : isWrong ? false : undefined) : undefined
                    )}
                    aria-label={`المركز ${rank}${isSelected ? ' (مختار)' : ''}`}
                    aria-pressed={isSelected}
                  >
                    {rank}
                  </button>
                );
              })}
            </div>

            {/* Reveal info */}
            {revealed && (
              <div
                className={`p-3 rounded ${
                  highContrast
                    ? 'bg-gray-900 border border-gray-700'
                    : 'lab-surface'
                }`}
              >
                <p className={`font-medium ${textClasses} ${presenterMode ? 'text-presenter-sm' : 'text-sm'}`}>
                  {pw.tiedRanks.length > 1 ? (
                    <>تعادل في المراكز <strong>{pw.tiedRanks.join(' أو ')}</strong> · الدرجة <bdi dir="ltr">{pw.score}/100</bdi></>
                  ) : (
                    <>المركز <strong>{pw.actualRank}</strong> · الدرجة <bdi dir="ltr">{pw.score}/100</bdi></>
                  )}
                </p>
                <p className={`mt-1 ${mutedClasses} ${presenterMode ? 'text-sm' : 'text-xs'}`}>
                  {pw.explanation}
                </p>
                <p className="challenge-feedback">
                  {selectedRanks[index] === undefined
                    ? 'لم تختر ترتيبًا.'
                    : pw.tiedRanks.includes(selectedRanks[index]) ? '✓ ترتيب صحيح' : '✕ ترتيب غير صحيح'}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex justify-center gap-4">
        {!revealed ? (
          <button
            onClick={revealRound}
            className={`lab-with-icon px-8 py-4 rounded-lg font-bold
              ${presenterMode ? 'text-presenter-base' : 'text-lg'}
              ${highContrast
                ? 'bg-green-600 text-white hover:bg-green-500 border-2 border-green-400'
                : 'lab-primary'}`}
          >
            <Icon name="list" /> اكشف الإجابات
          </button>
        ) : (
          <button
            onClick={resetGame}
            className={`lab-with-icon px-8 py-4 rounded-lg font-bold
              ${presenterMode ? 'text-presenter-base' : 'text-lg'}
              ${highContrast
                ? 'bg-blue-600 text-white hover:bg-blue-500 border-2 border-blue-400'
                : 'lab-primary'}`}
          >
            <Icon name="trophy" /> جولة جديدة
          </button>
        )}
      </div>

      {/* Key takeaway after reveal */}
      {revealed && strongestPasswords.length > 0 && (
        <div
          className={`p-6 rounded-lg ${
            highContrast
              ? 'bg-gray-900 border-2 border-gray-500'
              : 'lab-surface'
          }`}
        >
          <h3
            className={`font-bold mb-3 ${textClasses} ${
              presenterMode ? 'text-presenter-lg' : 'text-xl'
            }`}
          >
            ماذا نتعلّم؟
          </h3>
          <p className={`${mutedClasses} ${presenterMode ? 'text-presenter-sm' : 'text-base'}`}>
            {strongestPasswords.length === 1 ? 'أقوى مثال في الجولة' : 'أقوى أمثلة الجولة متعادلة'} بدرجة{' '}
            <bdi dir="ltr">{strongestPasswords[0].score}/100</bdi>.
          </p>
          <p className={`mt-3 ${mutedClasses} ${presenterMode ? 'text-presenter-sm' : 'text-base'}`}>
            <strong>تذكّر</strong> العبارة الطويلة من كلمات غير مترابطة قد تكون أسهل تذكّرًا وأصعب تخمينًا من كلمة قصيرة كثيرة الرموز.
          </p>
        </div>
      )}
    </div>
  );
}
