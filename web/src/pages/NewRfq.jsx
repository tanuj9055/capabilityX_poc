import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, FileUp, LayoutTemplate, MessageSquare } from 'lucide-react'
import { api } from '../api'
import { Busy, ErrorBox } from '../components/ui.jsx'

const EXAMPLES = [
  { tag: 'EV Parts', tone: 'bg-blue-50 text-[#2563EB]', text: '10,000 steel mounting brackets for an EV sub-assembly, JIT delivery to our Pune plant every 3 days' },
  { tag: 'Fasteners', tone: 'bg-violet-50 text-violet-700', text: 'Need 5000 M10 hex bolts, zinc plated, class 8.8' },
  { tag: 'Power', tone: 'bg-emerald-50 text-emerald-700', text: '200 nos 100 kVA 11kV distribution transformers for our DISCOM' },
  { tag: 'Railways', tone: 'bg-amber-50 text-amber-700', text: 'Welded MS frames for railway coach interiors, about 1.5 tonnes each' },
]

export default function NewRfq() {
  const [tab, setTab] = useState('chat')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(null)
  const [err, setErr] = useState(null)
  const [templates, setTemplates] = useState([])
  const nav = useNavigate()
  useEffect(() => { api.get('/templates').then(setTemplates).catch(setErr) }, [])

  const run = async (label, fn) => {
    setErr(null); setBusy(label)
    try { await fn() } catch (e) { setErr(e) } finally { setBusy(null) }
  }
  const startChat = () => run('Choosing the right RFQ template…', async () => {
    const r = await api.post('/rfqs/chat', { message: msg }); nav(`/rfq/${r.id}/build`)
  })
  const upload = (f) => f && run('Reading the RFQ and extracting requirements… (≈30–60 s)', async () => {
    const r = await api.upload('/rfqs/upload', f); nav(`/rfq/${r.id}/review`)
  })
  const fromTemplate = (tid) => run('Creating draft…', async () => {
    const r = await api.post('/rfqs/from-template', { template_id: tid }); nav(`/rfq/${r.id}/build`)
  })

  const TabBtn = ({ k, icon: Icon, children }) => (
    <button onClick={() => setTab(k)}
      className={`flex items-center justify-center gap-2 rounded-full px-5 py-2 text-[13px] font-medium transition-all ${
        tab === k
          ? 'bg-[#2563EB] text-white shadow-[0_2px_8px_rgba(37,99,235,0.28)]'
          : 'text-slate-600 hover:text-slate-900'
      }`}>
      <Icon size={15} className={tab === k ? 'text-white' : 'text-slate-400'} />{children}
    </button>
  )

  return (
    <div className="mx-auto max-w-5xl">
      {busy && <Busy label={busy} />}
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Create a <span className="text-[#2563EB]">New RFQ</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Describe what you need, upload an existing tender document, or start from a structured template.</p>
      </div>

      <div className="mb-6 flex justify-center">
        <div className="inline-flex gap-1 rounded-full border border-slate-200/80 bg-white p-1.5 shadow-[0_2px_12px_rgba(37,99,235,0.06)]">
          <TabBtn k="chat" icon={MessageSquare}>Chat to build</TabBtn>
          <TabBtn k="upload" icon={FileUp}>Upload RFQ</TabBtn>
          <TabBtn k="template" icon={LayoutTemplate}>From template</TabBtn>
        </div>
      </div>

      <ErrorBox error={err} />

      {tab === 'chat' && (
        <div>
          <div className="card p-7">
            <div className="mb-2.5 text-base font-semibold text-slate-900">What do you need to source?</div>
            <textarea className="input h-36 resize-none text-sm" value={msg} onChange={e => setMsg(e.target.value)}
              placeholder="Describe the item, quantity, delivery… the assistant will ask for the rest." />
            <div className="mt-5 flex justify-end">
              <button className="btn-primary px-7 py-2.5" disabled={!msg.trim()} onClick={startChat}>Start building <ArrowRight size={14} /></button>
            </div>
          </div>
          <div className="mt-6">
            <div className="mb-3 text-center text-xs font-medium text-slate-500">Or try an example:</div>
            <div className="grid gap-3 sm:grid-cols-2">
              {EXAMPLES.map(x => (
                <button key={x.text} onClick={() => setMsg(x.text)}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-left text-[13px] text-slate-600 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50/20 hover:shadow-sm">
                  <span className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${x.tone}`}>{x.tag}</span>
                  <span className="leading-relaxed text-slate-700">{x.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'upload' && (
        <label className="card flex cursor-pointer flex-col items-center gap-3 border-2 border-dashed border-blue-200/80 p-12 text-center transition hover:border-[#2563EB] hover:bg-blue-50/20">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
            <FileUp size={24} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">Upload your RFQ / tender document</div>
            <div className="mt-1 text-xs text-slate-500">.docx, .pdf (text or scanned), .png / .jpg — requirements are extracted and mapped to supplier data points</div>
          </div>
          <span className="btn-primary mt-1 px-5 text-xs">Choose file</span>
          <input type="file" className="hidden" accept=".docx,.pdf,.png,.jpg,.jpeg,.txt" onChange={e => upload(e.target.files[0])} />
        </label>
      )}

      {tab === 'template' && (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {templates.map(t => (
            <button key={t.id} onClick={() => fromTemplate(t.id)} className="card group flex flex-col justify-between p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 group-hover:text-[#2563EB]">{t.name}</span>
                  <ArrowRight size={14} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
                </div>
                <div className="mt-1.5 text-xs leading-relaxed text-slate-500">{t.description}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
