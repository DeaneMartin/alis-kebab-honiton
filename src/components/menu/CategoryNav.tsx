'use client';

import { useEffect, useRef, useState } from 'react';
import type { Category } from '@/types';

interface CategoryNavProps {
  categories: Category[];
}

/**
 * Sticky pill scroll-spy. Tracks the currently visible category section
 * (h2#slug headings) and auto-scrolls the chip rail to keep the active
 * chip in view.
 */
export function CategoryNav({ categories }: CategoryNavProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [active, setActive] = useState<string>(categories[0]?.slug || '');

  useEffect(() => {
    const headings = categories
      .map((c) => document.getElementById(c.slug))
      .filter((el): el is HTMLElement => !!el);
    if (!headings.length) return;

    const onScroll = () => {
      // Pick the heading closest to but past the sticky offset
      const offset = 180;
      let current = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top - offset <= 0) current = h.id;
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [categories]);

  // Keep active chip in view
  useEffect(() => {
    const chip = chipRefs.current[active];
    const rail = railRef.current;
    if (chip && rail) {
      const cl = chip.offsetLeft;
      const cw = chip.offsetWidth;
      const rl = rail.scrollLeft;
      const rw = rail.clientWidth;
      if (cl < rl + 32) rail.scrollTo({ left: cl - 24, behavior: 'smooth' });
      else if (cl + cw > rl + rw - 32) rail.scrollTo({ left: cl + cw - rw + 24, behavior: 'smooth' });
    }
  }, [active]);

  return (
    <div className="sticky top-[88px] sm:top-[96px] z-40 bg-warm-paper/85 backdrop-blur-md border-b border-warm-dark/8">
      <div
        ref={railRef}
        className="mx-auto max-w-7xl overflow-x-auto scrollbar-hide"
      >
        <div className="flex gap-2 px-4 py-3">
          {categories.map((cat) => (
            <a
              key={cat.id}
              ref={(el) => { chipRefs.current[cat.slug] = el; }}
              href={`#${cat.slug}`}
              className={`scroll-chip ${active === cat.slug ? 'scroll-chip-active' : ''}`}
            >
              {cat.name}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
