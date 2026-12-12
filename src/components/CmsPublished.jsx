import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// Published CMS rows (admin panel) shown on public pages.
export default function CmsPublished({ kinds = [] }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    let alive = true;
    supabase.from('cms_content').select('id,kind,title,body,publish_date,updated_at')
      .eq('status', 'published').in('kind', kinds)
      .order('updated_at', { ascending: false }).limit(20)
      .then(({ data }) => { if (alive) setRows(data || []); })
      .catch(() => {});
    return () => { alive = false; };
  }, [kinds.join(',')]);
  if (!rows.length) return null;
  return (
    <section className="space-y-3" aria-label="Latest updates">
      {rows.map((r) => (
        <article key={r.id} className="rounded-2xl bg-white border border-[#F3D9C8] p-4 shadow-sm">
          <p className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">Latest Update</p>
          <h3 className="mt-1 font-extrabold text-[#102A43]">{r.title}</h3>
          {r.body?.text ? <p className="mt-1 text-sm text-[#334E68] whitespace-pre-line">{r.body.text}</p> : null}
          {Array.isArray(r.body?.points) ? (
            <ul className="mt-2 list-disc pl-5 text-sm text-[#334E68] space-y-1">
              {r.body.points.map((p, i) => <li key={i}>{typeof p === 'string' ? p : p?.en || p?.text || ''}</li>)}
            </ul>
          ) : null}
        </article>
      ))}
    </section>
  );
}
