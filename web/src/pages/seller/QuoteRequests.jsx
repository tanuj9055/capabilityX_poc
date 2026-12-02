import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { api } from '../../api'
import { Badge, ErrorBox, Spinner } from '../../components/ui.jsx'

export default function QuoteRequests() {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { api.get('/seller/requests').then(setRows).catch(setErr) }, [])

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-semibold">Quote Requests</h1>
        <p className="mt-0.5 text-sm text-slate-500">Buyers who matched your profile and want a quotation from you. Open one to read the RFQ and quote or decline.</p>
      </div>
      <ErrorBox error={err} />
      {!rows && !err && <Spinner label="Loading…" />}
      {rows?.length === 0 && <div className="card p-10 text-center text-sm text-slate-500">No quote requests yet.</div>}
      {rows?.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr><th className="px-4 py-2.5 text-left">RFQ</th><th className="px-4 py-2.5 text-left">Buyer</th><th className="px-4 py-2.5 text-left">Deadline</th><th className="px-4 py-2.5 text-left">Status</th><th /></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(r => (
                  <tr key={r.id} className="group hover:bg-slate-50/70">
                    <td className="px-4 py-3"><Link to={`/requests/${r.id}`} className="font-semibold text-slate-900 group-hover:text-[#2563EB]">{r.rfq.title}</Link><div className="mt-0.5 font-mono text-[11px] text-slate-500">{r.rfq.ref}</div></td>
                    <td className="px-4 py-3 text-slate-700">{r.buyer_name}</td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">{r.deadline}</td>
                    <td className="space-x-1.5 px-4 py-3">
                      <Badge k={r.status} />
                      {r.status === 'quoted' && r.revision > 1 && <span className="text-xs text-slate-400">rev {r.revision}</span>}
                      {r.outcome && <Badge k={r.outcome} />}
                    </td>
                    <td className="px-4 py-3 text-right"><Link to={`/requests/${r.id}`} className="inline-flex text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"><ChevronRight size={16} /></Link></td>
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
