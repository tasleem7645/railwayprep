import React, { useState } from 'react';
import { ExternalLink, ShoppingCart, BookOpen, CheckCircle2 } from 'lucide-react';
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
    <section className="py-8 sm:py-12 border-t border-[#DFE3E8] bg-[#F7F9FB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFF3E8] border border-[#F3C9A8] text-[#B34A08] font-bold text-xs mb-3">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Recommended Study Books</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#102A43] tracking-tight">
            Best RRB ALP &amp; Technician Preparation Books
          </h1>
          <p className="text-xs sm:text-sm text-[#5B6570] mt-2">
            Chapter-wise TCS previous year question books with detailed bilingual explanations, matched to the current syllabus.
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
                    ? 'bg-[#C24E0A] text-white font-black'
                    : 'bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] hover:border-[#C3CCD4] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]'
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
              className="p-5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#C3CCD4] transition-colors shadow-[0_1px_3px_rgba(16,42,67,0.07)] flex flex-col justify-between group"
            >
              <div>
                {/* Book Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#FFF3E8] text-[#B34A08] border border-[#F3C9A8]">
                    {book.badge}
                  </span>
                  <span className="text-[10px] font-bold text-[#102A43] bg-[#EEF3F8] px-1.5 py-0.5 rounded-md border border-[#D6E2EE]">
                    Bilingual PYQ
                  </span>
                </div>

                {/* Book Image Cover Thumbnail */}
                <a href={book.buyUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label={book.title} onClick={() => trackEvent('affiliate_book_click', { book_id: book.id, book_title: book.title, subject_filter: selectedSubject })} className="aspect-[16/9] rounded-lg overflow-hidden mb-3.5 relative bg-[#F7F9FB] border border-[#DFE3E8] flex items-center justify-center">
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

                <div className="text-[11px] font-semibold text-[#1D6FB8] mb-1 truncate">
                  {book.publisher}
                </div>

                <h3 className="text-sm font-bold text-[#102A43] group-hover:text-[#C24E0A] transition-colors line-clamp-2 mb-2">
                  <a href={book.buyUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" onClick={() => trackEvent('affiliate_book_click', { book_id: book.id, book_title: book.title, subject_filter: selectedSubject })}>{book.title}</a>
                </h3>

                {/* Edition & Syllabus Note (Amazon Associates Compliant — Live Pricing on Amazon) */}
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-[#5B6570] mb-4 pt-1 border-t border-[#DFE3E8]">
                  <span className="inline-flex items-center gap-1 text-[#102A43] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Syllabus Matched
                  </span>
                  <span className="text-[#5B6570] font-bold">Price on Amazon.in</span>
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
                className="w-full min-h-[44px] py-2.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>View on Amazon.in</span>
                <ExternalLink className="w-3 h-3 text-white/80" />
              </a>
            </div>
          ))}
        </div>

        {/* Affiliate Disclosure Notice */}
        <div className="text-center text-[11px] text-[#5B6570] mt-8">
          *Disclosure: As an Amazon Associate, we earn from qualifying purchases at no additional cost to you.
        </div>

      </div>
    </section>
  );
}
