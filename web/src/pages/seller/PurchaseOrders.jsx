import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { api, inr } from '../../api'
import { ErrorBox, Spinner } from '../../components/ui.jsx'

export default function PurchaseOrders() {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { api.get('/seller/pos').then(setRows).catch(setErr) }, [])

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-semibold">Purchase Orders</h1>
        <p className="mt-0.5 text-sm text-slate-500">Orders buyers have issued to you on your accepted quotations.</p>
      </div>
      <ErrorBox error={err} />
      {!rows && !err && <Spinner label="Loading…" />}
      {rows?.length === 0 && <div className="card p-10 text-center text-sm text-slate-500">No purchase orders yet. When a buyer accepts your quotation, the PO arrives here.</div>}
      {rows?.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr><th className="px-4 py-2.5 text-left">PO</th><th className="px-4 py-2.5 text-left">Buyer</th><th className="px-4 py-2.5 text-left">RFQ</th><th className="px-4 py-2.5 text-right">Value</th><th className="px-4 py-2.5 text-left">Deliver by</th><th className="px-4 py-2.5 text-left">Received</th><th /></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(r => (
                  <tr key={r.id} className={`group ${r.unread ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'}`}>
                    <td className="px-4 py-3"><Link to={`/pos/${r.id}`} className="font-mono text-xs font-semibold text-[#2563EB] hover:underline">{r.po_number}</Link>
                      {r.unread && <span className="ml-2 rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-semibold uppercase text-white">New</span>}</td>
                    <td className="px-4 py-3 text-slate-700">{r.buyer_name}</td>
                    <td className="px-4 py-3"><div className="font-medium text-slate-900">{r.title}</div><div className="font-mono text-[11px] text-slate-500">{r.rfq_ref}</div></td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-800">{inr(r.total)}</td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">{r.delivery_date || '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{r.issued_at?.slice(0, 16).replace('T', ' ')}</td>
                    <td className="px-4 py-3 text-right"><Link to={`/pos/${r.id}`} className="inline-flex text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"><ChevronRight size={16} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
