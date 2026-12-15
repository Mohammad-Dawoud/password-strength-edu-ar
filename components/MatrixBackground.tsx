'use client';

import { useEffect, useRef } from 'react';

const rowHeight = 21;
const frameInterval = 1000 / 30;
const colors = [
  'rgba(12, 255, 128, .035)', 'rgba(12, 255, 128, .07)', 'rgba(12, 255, 128, .11)',
  'rgba(12, 255, 128, .17)', 'rgba(52, 255, 158, .24)', 'rgba(142, 255, 193, .39)',
];

interface Column {
  x: number;
  head: number;
  speed: number;
  length: number;
  digits: number[];
}

export default function MatrixBackground({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    const glyphs = document.createElement('canvas');
    const sprite = glyphs.getContext('2d');
    if (!canvas || !context || !sprite) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let columns: Column[] = [];
    let frame = 0;
    let last = 0;

    const makeColumn = (x: number, head: number): Column => {
      const length = 7 + Math.floor(Math.random() * 14);
      return {
        x, head, length,
        speed: 34 + Math.random() * 60,
        digits: Array.from({ length }, () => Number(Math.random() >= 0.5)),
      };
    };

    const paint = () => {
      context.clearRect(0, 0, width, height);
      for (const column of columns) {
        const head = Math.floor(column.head / rowHeight) * rowHeight;
        for (let i = 0; i < column.length; i++) {
          const y = head - i * rowHeight;
          if (y <= -rowHeight || y >= height) continue;
          const shade = colors.length - 1 - Math.ceil(i * (colors.length - 1) / column.length);
          context.drawImage(glyphs, column.digits[i] * 16, shade * rowHeight, 16, rowHeight,
            column.x, y, 16, rowHeight);
        }
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(bounds.width));
      height = Math.max(1, Math.round(bounds.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1800000 / (width * height)));
      canvas.width = Math.ceil(width * dpr);
      canvas.height = Math.ceil(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spacing = Math.max(26, Math.ceil(width / 52));
      columns = Array.from({ length: Math.ceil(width / spacing) }, (_, index) =>
        makeColumn(index * spacing + Math.floor(Math.random() * 8), (Math.random() * 1.33 - 0.1) * height));
      if (!document.hidden) paint();
    };

    const tick = (time: number) => {
      if (time - last >= frameInterval) {
        const seconds = Math.min((time - last) / 1000, 0.1);
        last = time;
        columns = columns.map(column => {
          column.head += column.speed * seconds;
          return column.head - column.length * rowHeight > height
            ? makeColumn(column.x, -Math.random() * height * 0.55)
            : column;
        });
        paint();
      }
      frame = window.requestAnimationFrame(tick);
    };

    const syncMotion = () => {
      window.cancelAnimationFrame(frame);
      if (document.hidden) return;
      paint();
      if (!paused && !motion.matches) {
        last = performance.now();
        frame = window.requestAnimationFrame(tick);
      }
    };

    glyphs.width = 32;
    glyphs.height = colors.length * rowHeight;
    sprite.font = '600 15px monospace';
    sprite.textBaseline = 'middle';
    colors.forEach((color, index) => {
      sprite.fillStyle = color;
      sprite.fillText('0', 3, index * rowHeight + 10);
      sprite.fillText('1', 19, index * rowHeight + 10);
    });
    resize();
    syncMotion();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', syncMotion);
    motion.addEventListener('change', syncMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncMotion);
      motion.removeEventListener('change', syncMotion);
    };
  }, [paused]);

  return <canvas ref={canvasRef} className="matrix-background" aria-hidden="true" />;
}
