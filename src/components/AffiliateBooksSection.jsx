import React, { useState } from 'react';
import { BookOpen, Star, ExternalLink, ShoppingCart, Sparkles, CheckCircle2 } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { trackEvent } from '../utils/googleServices';

export default function AffiliateBooksSection() {
  const { affiliate } = MONETIZATION_CONFIG;
  const [selectedSubject, setSelectedSubject] = useState('all');

  const filteredBooks = affiliate.recommendedBooks.filter(book => {
    if (selectedSubject === 'all') return true;
    if (selectedSubject === 'maths') return book.id.includes('maths');
    if (selectedSubject === 'science') return book.id.includes('science');
    if (selectedSubject === 'reasoning') return book.id.includes('reasoning');
    if (selectedSubject === 'practice') return book.id.includes('alp') || book.id.includes('practice');
    return true;
  });

  return (
    <section className="py-8 sm:py-12 border-t border-slate-800/80 bg-[#070B18]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/30 text-amber-300 font-bold text-xs mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Top Toppers Choice • Recommended Study Books</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Best RRB ALP &amp; Technician Preparation Books
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Carefully curated chapterwise TCS previous year question books with detailed bilingual explanations.
          </p>

          {/* Subject Filter Tabs */}
          <div className="flex items-center justify-start sm:justify-center gap-2 mt-5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {[
              { key: 'all', label: 'All Books' },
              { key: 'maths', label: 'Mathematics' },
              { key: 'science', label: 'General Science' },
              { key: 'reasoning', label: 'Reasoning' }
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setSelectedSubject(f.key)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedSubject === f.key
                    ? 'bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-400/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Book Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredBooks.map(book => (
            <div 
              key={book.id}
              className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-900 transition-all shadow-xl flex flex-col justify-between group"
            >
              <div>
                {/* Book Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {book.badge}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                    Bilingual PYQ
                  </span>
                </div>

                {/* Book Image Cover Thumbnail */}
                <a href={book.buyUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label={book.title} onClick={() => trackEvent('affiliate_book_click', { book_id: book.id, book_title: book.title, subject_filter: selectedSubject })} className="rp-keep-dark aspect-[16/9] rounded-2xl overflow-hidden mb-3.5 relative group-hover:scale-[1.02] transition-transform bg-slate-950 border border-slate-800/80 flex items-center justify-center">
                  <img 
                    src={book.coverUrl} 
                    alt={book.title} 
                    width="768"
                    height="432"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:opacity-100 transition-opacity"
                  />
                </a>

                <div className="text-[11px] font-semibold text-teal-400 mb-1 truncate">
                  {book.publisher}
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 mb-2">
                  <a href={book.buyUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" onClick={() => trackEvent('affiliate_book_click', { book_id: book.id, book_title: book.title, subject_filter: selectedSubject })}>{book.title}</a>
                </h3>

                {/* Edition & Syllabus Note (Amazon Associates Compliant — Live Pricing on Amazon) */}
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-slate-400 mb-4 pt-1 border-t border-slate-800/80">
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Syllabus Matched
                  </span>
                  <span className="text-amber-300 font-bold">Check Price on Amazon</span>
                </div>
              </div>

              {/* Buy on Amazon Button */}
              <a
                href={book.buyUrl}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                onClick={() =>
                  trackEvent('affiliate_book_click', {
                    book_id: book.id,
                    book_title: book.title,
                    subject_filter: selectedSubject,
                  })
                }
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 active:scale-98 transition-all"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>View on Amazon.in</span>
                <ExternalLink className="w-3 h-3 text-slate-950/70" />
              </a>
            </div>
          ))}
        </div>

        {/* Affiliate Disclosure Notice */}
        <div className="text-center text-[11px] text-slate-400 mt-8">
          *Disclosure: As an Amazon Associate, we earn from qualifying purchases at no additional cost to you.
        </div>

      </div>
    </section>
  );
}
