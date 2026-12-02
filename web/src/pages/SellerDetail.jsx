import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { api } from '../api'
import { Badge, ErrorBox, Spinner } from '../components/ui.jsx'

export default function SellerDetail() {
  const { id, sid } = useParams()
  const [d, setD] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { api.get(`/rfqs/${id}/sellers/${sid}`).then(setD).catch(setErr) }, [id, sid])
  if (err) return <ErrorBox error={err} />
  if (!d) return <Spinner label="Loading…" />
  const { seller, score, rows, categories } = d
  const rejected = score.status === 'rejected'

  return (
    <div>
      <Link to={`/rfq/${id}/results`} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"><ArrowLeft size={14} />Back to results</Link>
      <div className="card mb-5 flex flex-wrap items-start justify-between gap-4 p-6">
        <div>
          <h1 className="text-2xl font-semibold">{seller.name}</h1>
          <div className="mt-0.5 text-sm text-slate-500">{seller.city && seller.city !== '—' ? `${seller.city} · ` : ''}{seller.category_label}</div>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600">{seller.profile}</p>
        </div>
        <div className="text-right">
          {rejected
            ? <span className="inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">Rejected</span>
            : <div className="font-mono text-3xl font-bold text-[#2563EB]">{Math.round(score.total)}<span className="text-sm font-normal text-slate-400">/100</span></div>}
          {!rejected && <div className="mt-1 text-xs text-slate-500">{score.counts.full} met · {score.counts.partial} partial · {score.counts.not} not met · {score.counts.na} N/A</div>}
        </div>
      </div>

      {rejected && (
        <div className="mb-5 rounded-2xl border border-red-200/80 bg-red-50/70 p-5 text-sm">
          <div className="font-semibold text-red-800">Failed mandatory requirement{score.failed.length > 1 ? 's' : ''}:</div>
          <div className="mt-2 space-y-1.5">
            {score.failed.map(f => <div key={f.req_id} className="text-xs leading-relaxed text-slate-700">✗ <b>{f.text}</b> — {f.reason}</div>)}
          </div>
          <div className="mt-3 text-xs text-slate-500">Rejected at the mandatory gate, so the scored requirements were not assessed.</div>
        </div>
      )}

      {!rejected && <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(c => {
          const s = score.categories[c.id]
          const val = s ? Math.round(s.score) : 0
          return (
            <div key={c.id} className="card p-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">{c.label}</span>
                {s && <span className="font-mono text-sm font-bold text-slate-900">{val}</span>}
              </div>
              {s ? <>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full transition-all duration-500 ${val >= 70 ? 'bg-emerald-500' : val >= 40 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${val}%` }} />
                </div>
                <div className="mt-2 text-[11px] text-slate-400">{s.n} requirement{s.n > 1 ? 's' : ''}</div>
              </>
                : <div className="text-xs text-slate-400">No requirement in this category</div>}
            </div>
          )
        })}
      </div>}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr><th className="px-4 py-3 text-left">Requirement</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Supplier value</th><th className="px-4 py-3 text-left">Reason</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(r => (
                <tr key={r.id} className="align-top hover:bg-slate-50/60">
                  <td className="px-4 py-3.5"><div className="font-medium text-slate-900">{r.text}</div><div className="mt-1.5"><Badge k={r.type} /></div></td>
                  <td className="px-4 py-3.5"><Badge k={r.status} /></td>
                  <td className="px-4 py-3.5 text-xs">
                    <div className="space-y-1.5">
                      {r.values.map(v => (
                        <div key={v.id} className="leading-relaxed">
                          <span className="font-medium text-slate-500">{v.label}:</span>{' '}
                          <span className="text-slate-800">{v.value || <i className="text-slate-400">data not available</i>}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-600">{r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
