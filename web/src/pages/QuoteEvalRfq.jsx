import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Award, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { api, inr } from '../api'
import { Badge, Busy, Collapsible, ErrorBox, ScoreBar, Spinner } from '../components/ui.jsx'

const KIND = { numeric: 'Numeric (calculated)', threshold: 'Threshold (calculated)', descriptive: 'Descriptive (AI)' }
const day = (s) => s ? s.slice(0, 16).replace('T', ' ') : '—'
const deviations = (q) => (q.compliance || []).filter(c => c.response === 'deviation')

export default function QuoteEvalRfq() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [criteria, setCriteria] = useState(null)
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(null)
  const [open, setOpen] = useState(null)  // request id shown in the drawer
  const nav = useNavigate()

  const load = () => api.get(`/rfqs/${id}/quotes`).then(d => {
    setData(d)
    setCriteria(c => c || (d.evaluation?.criteria || d.default_criteria).map(x => ({ ...x })))
  }).catch(setErr)
  useEffect(() => { load() }, [id])  // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (label, fn) => {
    setBusy(label); setErr(null)
    try { await fn() } catch (e) { setErr(e) } finally { setBusy(null) }
  }
  if (!data) return err ? <ErrorBox error={err} /> : <Spinner label="Loading…" />

  const { rfq, requests, evaluation, fields } = data
  const quoted = requests.filter(r => r.status === 'quoted')
  const accepted = requests.find(r => r.outcome === 'accepted')
  const selected = requests.find(r => r.outcome === 'selected')
  const byId = Object.fromEntries(requests.map(r => [r.id, r]))
  const weightSum = (criteria || []).reduce((s, c) => s + (Number(c.weight) || 0), 0)

  const runAnalysis = () => run('Scoring quotes…', async () => {
    const ev = await api.post(`/rfqs/${id}/evaluation/run`, { criteria })
    setData(d => ({ ...d, evaluation: ev }))
    setCriteria(ev.criteria.map(x => ({ ...x })))
  })
  // Accept does not accept yet: it opens a PO draft (PO BRD); the quote is Accepted when the PO is generated
  const accept = (qid) => run('Opening the PO draft…', async () => {
    await api.post(`/rfqs/${id}/quotes/${qid}/select`)
    nav(`/quotes/${id}/po`)
  })

  return (
    <div className="space-y-6">
      {busy && <Busy label={busy} />}
      <Link to="/quotes" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"><ArrowLeft size={14} />Quote Evaluation</Link>
      <div className="card p-6">
        <div className="font-mono text-xs text-slate-500">{rfq.ref}</div>
        <h1 className="mt-0.5 text-2xl font-semibold">{rfq.title}</h1>
        {rfq.summary && <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{rfq.summary}</p>}
        {accepted && <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900"><Award size={15} className="text-emerald-600" />Accepted quote: <b>{accepted.seller_name}</b>
          {data.po && <Link to={`/quotes/${id}/po`} className="ml-auto font-medium text-[#2563EB] hover:underline">PO {data.po.po_number} issued — view</Link>}</div>}
        {selected && <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">Selected: <b>{selected.seller_name}</b> — purchase order not generated yet. The supplier sees nothing until you generate it.
          <Link to={`/quotes/${id}/po`} className="btn-primary ml-auto py-1.5 text-xs">Continue the PO</Link></div>}
      </div>
      <ErrorBox error={err} />

      {/* tracker */}
      <Collapsible title="Response tracker" bodyClassName="p-0" right={<span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium normal-case tracking-normal text-slate-600">{requests.length}</span>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr><th className="px-6 py-2.5 text-left">Supplier</th><th className="px-4 py-2.5 text-left">Status</th><th className="px-4 py-2.5 text-left">Sent</th><th className="px-4 py-2.5 text-left">Viewed</th>
                <th className="px-4 py-2.5 text-left">Quoted</th><th className="px-4 py-2.5 text-left">Deadline</th><th className="px-6 py-2.5 text-left">Note</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map(r => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3 font-semibold text-slate-900">{r.seller_name}</td>
                  <td className="px-4 py-3"><div className="flex gap-1.5"><Badge k={r.status} />{r.outcome && <Badge k={r.outcome} />}</div></td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{day(r.sent_at)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{day(r.viewed_at)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{day(r.submitted_at)}{r.revision > 1 && ` (rev ${r.revision})`}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{r.deadline}</td>
                  <td className="px-6 py-3 text-xs text-slate-500">{r.decline_reason ? `Declined: ${r.decline_reason}` : ''}</td>
                </tr>
              ))}
              {(() => {
                try {
                  const list = JSON.parse(localStorage.getItem(`cx_ext_suppliers_${id}`) || '[]')
                  return list.map(s => (
                    <tr key={s.id} className="bg-blue-50/20">
                      <td className="px-6 py-3 font-semibold text-slate-900">
                        {s.name} <span className="ml-1.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-[#2563EB]">External</span>
                      </td>
                      <td className="px-4 py-3"><Badge k="sent">External Invite</Badge></td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{s.sentAt}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">—</td>
                      <td className="px-4 py-3 text-xs text-slate-400">—</td>
                      <td className="px-4 py-3 font-mono text-xs">{requests[0]?.deadline || '—'}</td>
                      <td className="px-6 py-3 text-xs text-slate-500">{s.email}{s.phone ? ` · ${s.phone}` : ''}</td>
                    </tr>
                  ))
                } catch { return null }
              })()}
            </tbody>
          </table>
        </div>
      </Collapsible>

      {/* side-by-side comparison */}
      {quoted.length > 0 && (
        <Collapsible title="Quotes side by side" right={<span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium normal-case tracking-normal text-emerald-700">{quoted.length} quoted</span>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-slate-500"><th className="bg-transparent py-2.5 pr-4" />
                {quoted.map(r => <th key={r.id} className="min-w-48 bg-transparent px-4 py-2.5">
                  <button className="text-sm font-semibold normal-case tracking-normal text-[#2563EB] hover:underline" onClick={() => setOpen(r.id)}>{r.seller_name}</button>
                  {r.outcome && <div className="mt-1"><Badge k={r.outcome} /></div>}
                </th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                <CmpRow k="Items" qs={quoted} f={q => q.lines.map((l, i) => <div key={i} className="text-xs leading-relaxed">{l.desc} · {l.qty} {l.unit} × {inr(l.unit_price)}</div>)} />
                <CmpRow k="Subtotal" qs={quoted} f={q => inr(q.totals.subtotal)} />
                <CmpRow k="GST" qs={quoted} f={q => `${q.gst_pct ?? 0}% · ${inr(q.totals.tax)}`} />
                <CmpRow k="Freight" qs={quoted} f={q => inr(q.totals.freight)} />
                <CmpRow k={<b>Total landed price</b>} qs={quoted} f={q => <b>{inr(q.totals.landed_total)}</b>} best={q => q.totals.landed_total} />
                <CmpRow k="Lead time" qs={quoted} f={q => q.lead_time_days != null ? `${q.lead_time_days} days` : '—'} best={q => q.lead_time_days} />
                <CmpRow k="Quote validity" qs={quoted} f={q => q.validity_days != null ? `${q.validity_days} days` : '—'} />
                <CmpRow k="Payment" qs={quoted} f={q => <>{q.payment_days != null && <div>{q.payment_days} days credit</div>}<div className="text-xs text-slate-500">{q.payment_terms || '—'}</div></>} />
                <CmpRow k="Minimum order" qs={quoted} f={q => q.min_order ?? '—'} />
                <CmpRow k="Deviations" qs={quoted} f={q => deviations(q).length
                  ? deviations(q).map(c => <div key={c.req_id} className="text-xs text-red-700">{c.text}{c.note && ` — ${c.note}`}</div>)
                  : <span className="text-xs font-medium text-emerald-700">None — complies with all</span>} />
                <CmpRow k="How quoted" qs={quoted} f={q => <span className="text-xs text-slate-500">{q.mode === 'ai' ? 'AI-assisted draft' : q.mode === 'upload' ? `Uploaded${q.filename ? ` (${q.filename})` : ''}` : 'Standard template'}</span>} />
              </tbody>
            </table>
          </div>
        </Collapsible>
      )}

      {quoted.length === 0 && <div className="card p-8 text-center text-sm text-slate-500">No quotations received yet. Analysis opens once at least one supplier sends a quote.</div>}

      {/* criteria + analysis */}
      {quoted.length > 0 && criteria && (
        <Collapsible title="Evaluation criteria" subtitle="Numeric and threshold criteria are calculated by rule (same result every run). Descriptive criteria are judged by AI, with a reason.">
          <div className="space-y-2.5">
            {criteria.map((c, i) => {
              const set = (k, v) => setCriteria(criteria.map((x, j) => j === i ? { ...x, [k]: v } : x))
              return (
                <div key={i} className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 text-sm">
                  <input className="input w-56 py-1.5" value={c.name} onChange={e => set('name', e.target.value)} placeholder="Criterion name" />
                  <select className="input w-48 py-1.5" value={c.kind} onChange={e => set('kind', e.target.value)}>
                    {Object.entries(KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </select>
                  {c.kind !== 'descriptive' && (
                    <select className="input w-52 py-1.5" value={c.field || ''} onChange={e => setCriteria(criteria.map((x, j) => j === i ? { ...x, field: e.target.value, better: fields[e.target.value]?.better } : x))}>
                      <option value="">Calculated from…</option>
                      {Object.entries(fields).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
                    </select>
                  )}
                  {c.kind === 'numeric' && (
                    <select className="input w-36 py-1.5" value={c.better || 'lower'} onChange={e => set('better', e.target.value)}>
                      <option value="lower">Lower is better</option><option value="higher">Higher is better</option>
                    </select>
                  )}
                  {c.kind === 'threshold' && <label className="flex items-center gap-1.5 text-xs text-slate-500">{(c.better || fields[c.field]?.better) === 'higher' ? 'at least' : 'at most'}
                    <input className="input w-20 py-1.5 text-right" inputMode="decimal" value={c.limit ?? ''} onChange={e => set('limit', e.target.value)} /></label>}
                  {c.kind === 'descriptive' && <input className="input min-w-64 flex-1 py-1.5" value={c.description || ''} onChange={e => set('description', e.target.value)} placeholder="How should the AI judge this?" />}
                  <label className="ml-auto flex items-center gap-1.5 text-xs font-medium text-slate-500">Weight
                    <input className="input w-16 py-1.5 text-right font-mono" inputMode="decimal" value={c.weight} onChange={e => set('weight', e.target.value)} />%</label>
                  <button className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600" title="Remove" onClick={() => setCriteria(criteria.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <button className="btn-ghost py-1.5 text-xs" onClick={() => setCriteria([...criteria, { name: '', kind: 'descriptive', description: '', weight: 0 }])}><Plus size={12} /> Add criterion</button>
            <span className={`text-xs font-medium ${Math.abs(weightSum - 100) < 0.01 ? 'text-emerald-700' : 'text-red-600'}`}>Total weight: <b>{weightSum}%</b>{Math.abs(weightSum - 100) >= 0.01 && ' — must be 100%'}</span>
            <button className="btn-primary ml-auto" disabled={Math.abs(weightSum - 100) >= 0.01} onClick={runAnalysis}><Sparkles size={14} />{evaluation ? 'Re-run analysis' : 'Run analysis'}</button>
          </div>
        </Collapsible>
      )}

      {evaluation && (
        <Collapsible title="Ranking" subtitle={`Analysis run ${day(evaluation.run_at)} — saved; reopening this page shows the same result until you re-run it.`}>
          <div className="space-y-4">
            {evaluation.results.map(x => {
              const req = byId[x.request_id]
              return (
                <div key={x.request_id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                  <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-3.5">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${x.rank === 1 ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-700'}`}>{x.rank}</span>
                    <button className="text-base font-semibold text-[#2563EB] hover:underline" onClick={() => setOpen(x.request_id)}>{x.seller_name}</button>
                    <span className="font-mono text-sm text-slate-500">{inr(x.landed_total)}</span>
                    {req?.outcome && <Badge k={req.outcome} />}
                    <span className="ml-auto text-sm text-slate-600">Weighted score <b className="font-mono text-lg text-slate-900">{x.total}</b> / 100</span>
                  </div>
                  <table className="mt-3 w-full text-sm">
                    <tbody className="divide-y divide-slate-100">
                      {evaluation.criteria.map(c => {
                        const s = x.scores[c.id] || { score: 0, reason: '' }
                        return (
                          <tr key={c.id}>
                            <td className="w-60 py-2 pr-3 font-medium text-slate-800">{c.name} <span className="text-xs font-normal text-slate-400">· {c.weight}%{c.kind === 'descriptive' && ' · AI'}</span></td>
                            <td className="w-40 py-2"><ScoreBar value={s.score} /></td>
                            <td className="py-2 text-xs leading-relaxed text-slate-600">{s.reason}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  {(x.risks.length > 0 || x.points_to_confirm.length > 0) && (
                    <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                      {x.risks.length > 0 && <div className="rounded-xl border border-red-100 bg-red-50/40 p-3.5"><div className="mb-1.5 font-semibold text-red-700">Risks</div><ul className="list-disc space-y-1 pl-4 leading-relaxed text-slate-600">{x.risks.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
                      {x.points_to_confirm.length > 0 && <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-3.5"><div className="mb-1.5 font-semibold text-amber-800">Points to confirm</div><ul className="list-disc space-y-1 pl-4 leading-relaxed text-slate-600">{x.points_to_confirm.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Collapsible>
      )}

      {open && byId[open] && <Drawer r={byId[open]} canAccept={!accepted && !selected} onAccept={() => accept(open)} onClose={() => setOpen(null)} />}
    </div>
  )
}

function CmpRow({ k, qs, f, best }) {
  const vals = best ? qs.map(r => best(r.quotation)).filter(v => v != null && v > 0) : []
  const min = vals.length > 1 ? Math.min(...vals) : null
  return (
    <tr>
      <td className="py-2 pr-4 align-top text-xs text-slate-500">{k}</td>
      {qs.map(r => <td key={r.id} className={`px-3 py-2 align-top ${min != null && best(r.quotation) === min ? 'bg-emerald-50' : ''}`}>{f(r.quotation)}</td>)}
    </tr>
  )
}

function Drawer({ r, canAccept, onAccept, onClose }) {
  const q = r.quotation
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]" onClick={onClose}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{r.seller_name}</h2>
            <div className="mt-0.5 text-xs text-slate-500">Sent {day(r.submitted_at)} · revision {r.revision}</div>
          </div>
          <button className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="mb-4 flex gap-1.5"><Badge k={r.status} />{r.outcome && <Badge k={r.outcome} />}</div>
        <div className="overflow-hidden rounded-xl border border-slate-200/80">
          <table className="w-full text-sm">
            <thead><tr><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2 text-right">Qty</th><th className="px-3 py-2 text-right">Unit price</th><th className="px-3 py-2 text-right">Amount</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {q.lines.map((l, i) => <tr key={i}><td className="px-3 py-2">{l.desc}</td><td className="px-3 py-2 text-right font-mono text-xs">{l.qty} {l.unit}</td><td className="px-3 py-2 text-right font-mono text-xs">{inr(l.unit_price)}</td><td className="px-3 py-2 text-right font-mono text-xs font-semibold">{inr(l.amount)}</td></tr>)}
            </tbody>
          </table>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-slate-200/70 bg-slate-50/60 p-4 text-sm">
          <dt className="text-slate-500">Subtotal</dt><dd className="text-right font-mono text-xs text-slate-800">{inr(q.totals.subtotal)}</dd>
          <dt className="text-slate-500">GST ({q.gst_pct ?? 0}%)</dt><dd className="text-right font-mono text-xs text-slate-800">{inr(q.totals.tax)}</dd>
          <dt className="text-slate-500">Freight</dt><dd className="text-right font-mono text-xs text-slate-800">{inr(q.totals.freight)}</dd>
          <dt className="border-t border-slate-200 pt-2 font-semibold text-slate-900">Total landed price</dt><dd className="border-t border-slate-200 pt-2 text-right font-mono font-semibold text-slate-900">{inr(q.totals.landed_total)}</dd>
          <dt className="text-slate-500">Lead time</dt><dd className="text-right text-slate-800">{q.lead_time_days ?? '—'} days</dd>
          <dt className="text-slate-500">Validity</dt><dd className="text-right text-slate-800">{q.validity_days ?? '—'} days</dd>
          <dt className="text-slate-500">Payment</dt><dd className="text-right text-slate-800">{q.payment_terms || '—'}{q.payment_days != null && ` (${q.payment_days} d credit)`}</dd>
          <dt className="text-slate-500">Minimum order</dt><dd className="text-right text-slate-800">{q.min_order ?? '—'}</dd>
        </dl>
        {q.assumptions && <p className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/40 p-3 text-xs leading-relaxed text-slate-700"><span className="font-semibold text-slate-500">Assumptions: </span>{q.assumptions}</p>}
        <h3 className="mt-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Compliance</h3>
        <div className="space-y-1.5">
          {(q.compliance || []).length === 0 ? <p className="text-sm text-slate-500">No mandatory requirements.</p> : q.compliance.map(c => (
            <div key={c.req_id} className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/40 px-3 py-2 text-xs">
              <Badge k={c.response === 'deviation' ? 'not' : 'full'}>{c.response === 'deviation' ? 'Deviation' : 'Comply'}</Badge>
              <span className="leading-relaxed text-slate-700">{c.text}{c.note && <span className="text-slate-500"> — {c.note}</span>}</span>
            </div>
          ))}
        </div>
        <h3 className="mt-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Supporting information</h3>
        {q.supporting?.company && <p className="text-xs leading-relaxed text-slate-700">{q.supporting.company}</p>}
        {q.supporting?.certifications?.length > 0 && <p className="mt-1.5 text-xs text-slate-700"><span className="font-medium text-slate-500">Certifications: </span>{q.supporting.certifications.join(', ')}</p>}
        {q.supporting?.past_orders?.length > 0 && <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-slate-600">{q.supporting.past_orders.map((x, i) => <li key={i}>{x}</li>)}</ul>}
        {(r.checks || []).length > 0 && <div className="mt-4 space-y-1.5">{r.checks.map((c, i) => <div key={i} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{c.message}</div>)}</div>}
        {canAccept && <button className="btn-primary mt-6 w-full justify-center py-2.5" onClick={onAccept}><Award size={14} />Accept &amp; create purchase order</button>}
        {canAccept && <p className="mt-2 text-center text-xs text-slate-400">Opens a PO draft. The quote is accepted and the supplier notified only when you generate the PO.</p>}
      </div>
    </div>,
    document.body
  )
}
