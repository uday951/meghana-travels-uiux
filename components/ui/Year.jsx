'use client';
import { useEffect, useState } from 'react';
/* Build year in static HTML, corrected to the visitor's current year after mount. */
export default function Year() {
  const [y, setY] = useState(2026);
  useEffect(() => setY(new Date().getFullYear()), []);
  return <span>{y}</span>;
}
