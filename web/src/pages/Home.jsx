import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, FileText, Plus, Trash2 } from 'lucide-react'
import { api } from '../api'
import { Badge, ErrorBox, Spinner } from '../components/ui.jsx'

const MODE = { chat: 'Chat-built', upload: 'Uploaded', form: 'From template' }

export default function Home() {
  const [rfqs, setRfqs] = useState(null)
  const [err, setErr] = useState(null)
  const load = () => api.get('/rfqs').then(setRfqs).catch(setErr)
  useEffect(() => { load() }, [])
  const del = async (id) => { await api.del(`/rfqs/${id}`); load() }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">My RFQs</h1>
          <p className="mt-0.5 text-sm text-slate-500">Manage your sourcing requests, review extracted requirements, and view matched MSMEs.</p>
        </div>
        {rfqs?.length > 0 && (
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
            {rfqs.length} RFQ{rfqs.length === 1 ? '' : 's'}
          </span>
        )}
      </div>
      <ErrorBox error={err} />
      {!rfqs && !err && <Spinner label="Loading…" />}
      {rfqs?.length === 0 && (
        <div className="card flex flex-col items-center p-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
            <FileText size={22} />
          </div>
          <div className="text-sm font-medium text-slate-900">No RFQs yet</div>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Chat with the assistant, upload an existing tender document, or start from a manufacturing template.
          </p>
          <Link to="/new" className="btn-primary mt-4"><Plus size={14} />Create your first RFQ</Link>
        </div>
      )}
      {rfqs?.length > 0 && (
        <div className="card divide-y divide-slate-100 overflow-hidden">
          {rfqs.map(r => (
            <div key={r.id} className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/70">
              <Link to={`/rfq/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-500 transition group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-[#2563EB]">
                  <FileText size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-900 group-hover:text-[#2563EB]">{r.title || 'Untitled RFQ'}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span className="font-mono text-[11px] text-slate-600">{r.ref}</span>
                    <span>·</span>
                    <span>{MODE[r.mode]}</span>
                    <span>·</span>
                    <span>{new Date(r.updated_at || r.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </Link>
              <Badge k={r.status}>{{ draft: 'Draft', review: 'In review', results: 'Matched' }[r.status]}</Badge>
              <button className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600" title="Delete" onClick={() => del(r.id)}><Trash2 size={15} /></button>
              <Link to={`/rfq/${r.id}`} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"><ChevronRight size={16} /></Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
