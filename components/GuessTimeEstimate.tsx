'use client';

import { useEffect, useId, useState, type RefObject } from 'react';
import { formatGuessDuration, MAX_GUESS_INPUT, type GuessReply, type GuessRequest, type GuessScenario } from '@/utils/guessTime';

const debounceMs = 200;

export default function GuessTimeEstimate({ password, scenario, worker }: {
  password: string;
  scenario: GuessScenario;
  worker: RefObject<Worker | null>;
}) {
  const id = useId();
  const [reply, setReply] = useState<GuessReply>();
  const tooLong = password.length > MAX_GUESS_INPUT;

  useEffect(() => {
    if (!password || tooLong) return;

    let timeout: number | undefined;
    const onMessage = ({ data }: MessageEvent<GuessReply>) => {
      if (data.id !== id) return;
      window.clearTimeout(timeout);
      setReply(data);
    };
    const onError = () => {
      window.clearTimeout(timeout);
      worker.current?.terminate();
      worker.current = null;
      setReply({ id, guesses: null });
    };
    let activeWorker: Worker | null = null;
    const timer = window.setTimeout(() => {
      try {
        worker.current ??= new Worker(new URL('../utils/guessEstimator.worker.ts', import.meta.url));
        activeWorker = worker.current;
        activeWorker.addEventListener('message', onMessage);
        activeWorker.addEventListener('error', onError);
        activeWorker.postMessage({ id, password } satisfies GuessRequest);
        timeout = window.setTimeout(onError, 10_000);
      } catch {
        onError();
      }
    }, debounceMs);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
      activeWorker?.removeEventListener('message', onMessage);
      activeWorker?.removeEventListener('error', onError);
    };
  }, [id, password, tooLong, worker]);

  let display = '—';
  if (tooLong) display = 'الإدخال يتجاوز حد التقدير';
  else if (reply) display = reply.guesses === null ? 'التقدير غير متاح' : formatGuessDuration(reply.guesses, scenario);
  else if (password) display = 'جارٍ التقدير…';

  return <p className="lab-strength-label lab-time-value" aria-live="polite">{display}</p>;
}
