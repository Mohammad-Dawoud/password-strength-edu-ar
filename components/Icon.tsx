import type { SVGProps } from 'react';

const paths = {
  shield: 'M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Zm-3-10 2 2 4-4',
  warning: 'M12 3 2 21h20L12 3Zm0 6v5m0 3v.1',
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
  contrast: 'M12 3a9 9 0 1 0 0 18V3Zm2 .2a9 9 0 0 1 0 17.6',
  fullscreen: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  notes: 'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5',
  words: 'M4 5h16v11H8l-4 4V5Zm4 4h8m-8 3h6',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.1',
};

export default function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
    <path d={paths[name]} />
  </svg>;
}
