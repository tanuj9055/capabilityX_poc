import { useEffect, useState } from 'react'
import { ArrowRight, Building2, Factory, Landmark } from 'lucide-react'
import { api, setSession, slug } from '../api'
import { ErrorBox } from '../components/ui.jsx'

// Demo sign-in: no password. Buyer or FI types a name; seller picks one of the MSMEs.
export default function Login({ onLogin }) {
  const [company, setCompany] = useState('')
  const [fiCompany, setFiCompany] = useState('')
  const [sellers, setSellers] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { api.get('/sellers').then(setSellers).catch(setErr) }, [])

  const go = (s) => { setSession(s); onLogin(s) }
  const buyer = (e) => {
    e.preventDefault()
    const name = company.trim()
    if (slug(name).length >= 2) go({ role: 'buyer', id: slug(name), name })
  }
  const fiLogin = (e) => {
    e.preventDefault()
    const name = fiCompany.trim()
    if (slug(name).length >= 2) go({ role: 'fi', id: slug(name), name })
  }

  return (
    <div className="mx-auto mt-8 max-w-5xl">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 shadow-[0_2px_10px_rgba(37,99,235,0.06)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
          Demo sign-in · no password required
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-[-0.03em] text-slate-900 sm:text-5xl">
          Sign in to <span className="text-[#2563EB]">CapabilityX</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-500">
          Select your workspace role to access procurement, supplier quoting, or credit intelligence.
        </p>
      </div>
      <ErrorBox error={err} />
      <div className="grid gap-6 md:grid-cols-3">
        {/* Buyer */}
        <form className="card flex flex-col p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg" onSubmit={buyer}>
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <Building2 size={19} strokeWidth={1.75} />
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">Procurement</span>
          </div>
          <div className="mb-1.5 text-lg font-semibold text-slate-900">Buyer</div>
          <p className="mb-6 text-[13px] leading-relaxed text-slate-500">
            Create RFQs, match MSMEs, request quotes and compare them.
          </p>
          <div className="mt-auto">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Company name</label>
            <input
              className="input mb-4"
              placeholder="e.g. VoltEdge"
              value={company}
              onChange={e => setCompany(e.target.value)}
              autoFocus
            />
            <button
              className="btn-primary w-full justify-center py-2.5"
              disabled={slug(company.trim()).length < 2}
            >
              Sign in as buyer <ArrowRight size={14} />
            </button>
          </div>
        </form>

        {/* Supplier (MSME) */}
        <div className="card flex flex-col p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Factory size={19} strokeWidth={1.75} />
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">Vendor</span>
          </div>
          <div className="mb-1.5 text-lg font-semibold text-slate-900">Supplier (MSME)</div>
          <p className="mb-5 text-[13px] leading-relaxed text-slate-500">
            See quote requests from buyers and send quotations.
          </p>
          <div className="mt-auto space-y-2">
            {sellers?.map(s => (
              <button
                key={s.id}
                className="group flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 text-left text-xs transition hover:border-emerald-300 hover:bg-emerald-50/50 hover:shadow-2xs"
                onClick={() => go({ role: 'seller', id: s.id, name: s.name })}
              >
                <div>
                  <span className="block font-medium text-slate-800 group-hover:text-emerald-950">{s.name}</span>
                  {s.city !== '—' && <span className="text-[11px] text-slate-400">{s.city}</span>}
                </div>
                <ArrowRight size={13} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
              </button>
            ))}
          </div>
        </div>

        {/* Financial Institution (FI) */}
        <form className="card flex flex-col p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg" onSubmit={fiLogin}>
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Landmark size={19} strokeWidth={1.75} />
            </div>
            <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">Lending</span>
          </div>
          <div className="mb-1.5 text-lg font-semibold text-slate-900">Financial Institution (FI)</div>
          <p className="mb-6 text-[13px] leading-relaxed text-slate-500">
            Assess SME capability, evaluate lending risk, and fund opportunities.
          </p>
          <div className="mt-auto">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Institution name</label>
            <input
              className="input mb-4"
              placeholder="e.g. SBI, HDFC, MetalCapital"
              value={fiCompany}
              onChange={e => setFiCompany(e.target.value)}
            />
            <button
              className="btn-primary w-full justify-center !bg-violet-600 !shadow-[0_3px_12px_rgba(124,58,237,0.25)] py-2.5 hover:!bg-violet-700"
              disabled={slug(fiCompany.trim()).length < 2}
            >
              Sign in as FI <ArrowRight size={14} />
            </button>
          </div>
        </form>
      </div>
      <p className="mt-8 text-center text-xs text-slate-400">
        Each browser tab keeps its own sign-in, so you can be a buyer in one tab, a supplier in another, and an FI in a third.
      </p>
    </div>
  )
}
