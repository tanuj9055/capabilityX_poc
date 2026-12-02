import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Download, FileText } from 'lucide-react'
import { api, inr, sellerPoDocxUrl, sellerPoFileUrl } from '../../api'
import { Badge, ErrorBox, Spinner } from '../../components/ui.jsx'
import Preview from '../../components/Preview.jsx'

export default function PurchaseOrderView({ onRead }) {
  const { pid } = useParams()
  const [p, setP] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { api.get(`/seller/pos/${pid}`).then(x => { setP(x); onRead?.() }).catch(setErr) }, [pid])  // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return err ? <ErrorBox error={err} /> : <Spinner label="Loading…" />

  return (
    <div className="space-y-5">
      <Link to="/pos" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"><ArrowLeft size={14} />Purchase Orders</Link>
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="font-mono text-xs text-slate-500">{p.rfq_ref} · {p.title}</div>
            <h1 className="mt-0.5 text-2xl font-semibold">Purchase order {p.po_number}</h1>
            <div className="mt-1 text-sm text-slate-600">From <b>{p.buyer_name}</b> · <b className="font-mono text-slate-900">{inr(p.total)}</b> incl. GST · deliver by <b>{p.delivery_date || '—'}</b></div>
          </div>
          <Badge k="issued">Received {p.issued_at?.slice(0, 10)}</Badge>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <a className="btn-primary" href={sellerPoDocxUrl(p.id)}><Download size={14} />Download PO (.docx)</a>
          {p.file && <a className="btn-ghost" href={sellerPoFileUrl(p.id)}><FileText size={14} />Buyer's PO file ({p.file.name})</a>}
        </div>
      </div>
      <div className="card p-8"><Preview blocks={p.blocks} /></div>
    </div>
  )
}
