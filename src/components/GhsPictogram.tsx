import type { ReactNode } from 'react';
import { GHS_PICTOGRAM_META } from '../data/chemicals';
import type { GhsPictogramCode } from '../types/safety';

const symbols: Record<GhsPictogramCode, ReactNode> = {
  GHS01: <><path d="m15 49 19-9 8 13-18 9zM33 39l-2-13 8 7 3-19 5 13 10-8-3 12 11 2-12 5 7 9-11-4-2 12-6-13z"/><path d="m17 29 3-4 5 4-3 4zm42 24 5-1 2 5-6 1zM54 18l3-7 3 5zm-29 4 1-7 4 2z"/></>,
  GHS02: <path d="M40 13c5 13 16 16 16 30 0 10-7 16-17 16S22 53 22 44c0-8 5-15 11-20-1 8 2 11 4 12 5-6 6-13 3-23Zm-2 30c-3 3-6 6-6 9a7 7 0 0 0 14 0c0-4-3-6-4-10l-2 6zM21 63h38v3H21z" fillRule="evenodd"/>,
  GHS03: <><path d="M41 12c3 9 11 10 11 18 0 5-3 8-7 9l-10 1c-6-2-9-5-8-10 0-5 3-8 6-11 0 5 2 7 4 7 3-4 4-9 4-14z"/><circle cx="40" cy="48" r="13" fill="none" stroke="currentColor" strokeWidth="4"/><path d="M22 64h36v3H22z"/></>,
  GHS04: <g transform="rotate(-13 40 40)"><rect x="16" y="34" width="42" height="13" rx="6"/><path d="M55 38h9v5h-9zm8-3h3v11h-3z"/></g>,
  GHS05: <><path d="m19 20 18 7-2 6-17-7zm28-1 16 8-3 5-16-7z"/><path d="M28 34c2 3 3 4 3 6a2 2 0 0 1-4 0c0-2 0-3 1-6Zm24 1c2 3 3 4 3 6a2 2 0 0 1-4 0c0-2 0-3 1-6ZM15 46h23v5H15zm25 3 8 2 7-5 9 2 2 4-14 9-12-3-5-3 2-3 10 2 1-2-9-2z"/></>,
  GHS06: <><path d="M40 18c-9 0-15 6-15 14 0 6 4 10 8 11v6h14v-6c5-1 8-5 8-11 0-8-6-14-15-14Zm-6 18a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm12 0a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm-8 5 2-4 2 4z" fillRule="evenodd"/><path d="m24 50 32 11m0-11L24 61" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/></>,
  GHS07: <><path d="M35 18h10l-2 30h-6z"/><circle cx="40" cy="57" r="5"/></>,
  GHS08: <><circle cx="40" cy="24" r="9"/><path d="M20 62v-8c0-10 8-18 20-18s20 8 20 18v8z"/><path fill="#fff" d="m40 37 2 9 8-5-5 8 9 2-9 2 5 7-8-4-2 7-2-7-8 4 4-7-9-2 9-2-4-8 8 5z"/></>,
  GHS09: <><path d="m29 18 2 29h-4l1-16-9-8 2-2 7 6v-9zm-1 15 9-8 2 2-10 11zM16 49h24v3H16zm25 8c7-7 13-7 19-1l6-4v11l-6-4c-6 6-12 6-19-2zm4 0 2 1 1-2z" fillRule="evenodd"/><path d="M25 62h29v3H25z"/></>,
};

export default function GhsPictogram({ code, showLabel = false }: { code: GhsPictogramCode; showLabel?: boolean }) {
  const { label } = GHS_PICTOGRAM_META[code];
  return (
    <span className="pictogram">
      <svg className="pictogram-svg" viewBox="0 0 80 80" role="img" aria-label={code + ' — ' + label}>
        <path d="M40 4 76 40 40 76 4 40Z" stroke="#cf202d" strokeWidth="4" fill="#fff" />
        <g fill="currentColor" color="#111">{symbols[code]}</g>
      </svg>
      {showLabel && <span>{label}</span>}
    </span>
  );
}
