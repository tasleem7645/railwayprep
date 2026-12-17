import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { filterLiveCmsRows } from '../utils/cmsPublish';

/**
 * Displays published Admin CMS rows (`cms_content`) on public views
 * when they don't already get rendered by a structured JSON quiz/affairs parser.
 */
export default function CmsPublished({ kinds = [] }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    let alive = true;
    supabase
      .from('cms_content')
      .select('id,kind,title,body,publish_date,updated_at')
      .eq('status', 'published')
      .in('kind', kinds)
      .order('updated_at', { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (!alive) return;
        // Structured quiz / current-affairs sets render directly as interactive cards;
        // here we render text/bulletin updates cleanly without duplication.
        const filtered = filterLiveCmsRows(data).filter((r) => {
          if (r.kind === 'daily_quiz' && Array.isArray(r.body?.questions) && r.body.questions.length > 0) {
            return false;
          }
          if (r.kind === 'current_affairs' && Array.isArray(r.body?.points) && r.body.points.length > 0) {
            return false;
          }
          return true;
        });
        setRows(filtered);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [kinds.join(',')]);

  if (!rows.length) return null;
  return (
    <section className="space-y-3" aria-label="Latest editorial updates">
      {rows.map((r) => (
        <article
          key={r.id}
          className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] border-l-4 border-l-[#EA580C] p-4 shadow-xs"
        >
          <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
            {r.kind === 'note' ? 'Study Note Update' : 'Latest Update'}
            {r.publish_date ? ` · ${r.publish_date}` : ''}
          </p>
          <h3 className="mt-1 font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{r.title}</h3>
          {r.body?.text ? (
            <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8] whitespace-pre-line">{r.body.text}</p>
          ) : null}
          {Array.isArray(r.body?.points) ? (
            <ul className="mt-2 list-disc pl-5 text-sm text-[#475569] dark:text-[#94A3B8] space-y-1">
              {r.body.points.map((p, i) => (
                <li key={i}>{typeof p === 'string' ? p : p?.en || p?.text || ''}</li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
    </section>
  );
}
