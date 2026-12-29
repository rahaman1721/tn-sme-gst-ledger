import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { searchHsnCatalog } from '../core/hsnCatalog.ts';
import type { HsnItemSpec } from '../core/types.ts';

export function HsnLookupPanel({ onSelect }: { onSelect: (item: HsnItemSpec) => void }) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchHsnCatalog(query), [query]);

  return (
    <div style={{ marginTop: 12 }}>
      <label style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
        <Search size={13} /> Search HSN / SAC Goods &amp; Services
      </label>
      <input
        className="input"
        style={{ marginTop: 4 }}
        placeholder="Filter by HSN (151311), oil, cotton, software..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {results.map((item) => (
          <button key={item.hsnCode} type="button" className="btn" onClick={() => onSelect(item)}>
            + {item.hsnCode} · {item.description.slice(0, 22)} ({item.defaultGstRate}%)
          </button>
        ))}
      </div>
    </div>
  );
}
