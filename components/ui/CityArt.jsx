'use client';
/* Illustrated postcard art for destinations that don't have a photo yet:
   a sky gradient (gradients are allowed inside scene skies), layered hills and the
   road, in the brand palette. Swap for a real photo via `photo` in lib/config.js. */
import { useId } from 'react';

const PALETTES = {
  sunrise: ['#F7C99A', '#F3A27A', '#FBE6CF', '#F8A220'],
  dusk: ['#2B4680', '#C96F6A', '#F3B48C', '#FFD39A'],
  morning: ['#CFE0EE', '#E9EFF6', '#F8F7F4', '#F8A220'],
};

export default function CityArt({ city, mood = 'sunrise' }) {
  const id = useId().replace(/:/g, '');
  const [top, mid, low, sun] = PALETTES[mood] || PALETTES.sunrise;
  return (
    <svg className="city-art" viewBox="0 0 160 200" role="img" aria-label={`Illustration: the road to ${city}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} /><stop offset=".55" stopColor={mid} /><stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <rect width="160" height="200" fill={`url(#sky${id})`} />
      <circle cx="104" cy="92" r="17" fill={sun} opacity=".9" />
      <path d="M0 118 C 30 96 52 104 74 92 C 98 80 122 98 160 86 L160 200 L0 200 Z" fill="#8FA3C4" opacity=".55" />
      <path d="M0 134 C 26 120 58 128 84 116 C 112 104 134 122 160 112 L160 200 L0 200 Z" fill="#5C739E" opacity=".75" />
      <path d="M0 152 C 40 140 74 150 104 140 C 126 133 144 140 160 136 L160 200 L0 200 Z" fill="#DCE6D3" />
      <path d="M58 200 C 66 176 82 160 104 146 L112 146 C 96 162 86 180 84 200 Z" fill="#13264F" />
      <path d="M71 200 C 77 182 90 166 108 147" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="4 4" opacity=".85" />
    </svg>
  );
}
