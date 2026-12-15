import type { SVGProps } from 'react';

const paths = {
  warning: 'M12 3 2 21h20L12 3Zm0 6v5m0 3v.1',
  lock: 'M6 10V7a6 6 0 0 1 12 0v3M5 10h14v12H5zM12 15v3',
  layers: 'm12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  chevronDown: 'm6 9 6 6 6-6',
  chevronLeft: 'm15 6-6 6 6 6',
  wand: 'm15 8 3 3M3 21l3 1L21 7l-4-4L3 18v3ZM6 3v4M4 5h4m11 11v4m-2-2h4',
  eye: 'M2 12s3-6 10-6 10 6 10 6-3 6-10 6-10-6-10-6ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'm3 3 18 18M10 6a11 11 0 0 1 2 0c7 0 10 6 10 6a14 14 0 0 1-3 3M6 7a14 14 0 0 0-4 5s3 6 10 6c1 0 3-.3 4-1M10 10a3 3 0 0 0 4 4',
  clear: 'M9 4h6m-12 3h18M6 7l1 14h10l1-14M10 11v6m4-6v6',
  meter: 'M3 17a9 9 0 0 1 18 0M12 17l5-5M7 20h10',
  trophy: 'M8 4h8v7a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 0h8',
  chart: 'M4 3v17h17M8 16l4-4 3 2 5-7',
  list: 'm3 6 2 2 3-3m3 2h10M3 12l2 2 3-3m3 2h10M3 18l2 2 3-3m3 2h10',
  bulb: 'M9 18h6m-6 3h6m-3-18a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10Z',
  pattern: 'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-8 3v4',
  text: 'M3 18 8 6l5 12M5 14h6m3 4 3-8 3 8m-5-3h4',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20.9 13.35A8.4 8.4 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z',
  pause: 'M9 5v14m6-14v14',
  play: 'm8 5 12 7-12 7V5Z',
  fullscreen: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  notes: 'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5',
  refresh: 'M20 7v5h-5M4 17v-5h5m-4-4a8 8 0 0 1 13-2l2 6m-16 0 2 6a8 8 0 0 0 13-2',
  copy: 'M8 8h12v12H8zM16 4H4v12',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.1',
  github: 'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.26-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.26-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.39.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.69-4.57 4.94.36.32.68.92.68 1.85v2.76c0 .27.18.58.69.48A10 10 0 0 0 12 2Z',
};

export default function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
    <path d={paths[name]} />
  </svg>;
}
