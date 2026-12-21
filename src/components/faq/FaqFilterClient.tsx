'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FaqSection } from '@/components/home/HomeClientSections';
import type { PublicFaq } from '@/services/cms';
import { cn } from '@/lib/utils';

export function FaqFilterClient({ faqs }: { faqs: PublicFaq[] }) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(faqs.map((f) => f.category)))],
    [faqs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((f) => {
      const catMatch = selectedCategory === 'All' || f.category === selectedCategory;
      const textMatch =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [faqs, query, selectedCategory]);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pricing, revisions, hosting, 3D, payments..."
            className="w-full rounded-xl border border-white/10 bg-[#070912] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition',
                selectedCategory === cat
                  ? 'border-violet-400/50 bg-violet-500/20 text-white'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel mt-8 rounded-2xl p-10 text-center text-sm text-slate-400">
          No questions match &ldquo;{query}&rdquo;. Try a different term or message us on the Contact page.
        </div>
      ) : (
        <div className="mt-6">
          <FaqSection faqs={filtered} showHeader={false} />
        </div>
      )}
    </div>
  );
}
