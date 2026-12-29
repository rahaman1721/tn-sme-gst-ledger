import React from 'react';
import { Trash2 } from 'lucide-react';
import type { InvoiceLineInput } from '../core/types.ts';

export function InvoiceLineEditor({
  lines,
  onUpdateQty,
  onRemove,
}: {
  lines: InvoiceLineInput[];
  onUpdateQty: (id: string, nextQty: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <table>
      <thead>
        <tr>
          <th>HSN</th>
          <th>Description</th>
          <th>Qty</th>
          <th>Unit INR</th>
          <th>GST %</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((l) => (
          <tr key={l.id}>
            <td>{l.hsnCode}</td>
            <td>{l.description}</td>
            <td>
              <input
                type="number"
                min={1}
                value={l.quantity}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  if (Number.isInteger(val) && val > 0) onUpdateQty(l.id, val);
                }}
                style={{ width: 64, padding: 4, border: '1px solid #cbd5e1', borderRadius: 6 }}
              />
            </td>
            <td>₹{l.unitPriceInr.toFixed(2)}</td>
            <td>{l.gstRate}%</td>
            <td>
              <button
                type="button"
                className="btn"
                disabled={lines.length <= 1}
                style={{ background: lines.length <= 1 ? '#94a3b8' : 'var(--danger)', padding: '5px 8px' }}
                onClick={() => onRemove(l.id)}
              >
                <Trash2 size={13} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
