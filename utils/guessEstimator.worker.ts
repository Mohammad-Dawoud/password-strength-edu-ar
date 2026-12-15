import { estimateGuesses } from './guessEstimator';
import type { GuessReply, GuessRequest } from './guessTime';

self.addEventListener('message', ({ data }: MessageEvent<GuessRequest>) => {
  let guesses: number | null = null;
  try {
    guesses = estimateGuesses(data.password)?.guesses ?? null;
  } catch {
    // Report a generic failure without logging the input or model result.
  }
  self.postMessage({ id: data.id, guesses } satisfies GuessReply);
});
