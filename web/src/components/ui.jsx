import { useState } from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, Check, ChevronDown, Loader2 } from 'lucide-react'

export const Spinner = ({ label }) => (
  <div className="flex items-center gap-2.5 py-8 text-[13px] text-slate-500">
    <Loader2 className="animate-spin text-[#2563EB]" size={16} />
    <span>{label}</span>
  </div>
)

export const Busy = ({ label }) => createPortal(
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f4f7fe]/70 backdrop-blur-sm">
    <div className="card animate-fade-in flex max-w-md items-center gap-3.5 border-blue-100/80 px-6 py-4 shadow-[0_12px_36px_-8px_rgba(37,99,235,0.18)]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#2563EB]">
        <Loader2 className="animate-spin" size={18} />
      </div>
      <div>
        <div className="text-[13px] font-semibold text-slate-900">{label}</div>
        <div className="text-[11px] text-slate-400">Please wait a moment…</div>
      </div>
    </div>
  </div>,
  document.body
)

export const ErrorBox = ({ error }) => error ? (
  <div className="my-2 flex items-start gap-2.5 rounded-lg border border-red-200/80 bg-red-50/70 px-3.5 py-2.5 text-[13px] text-red-800">
    <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
    <span>{String(error.message || error)}</span>
  </div>
) : null

const STATUS = {
  draft: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  review: 'bg-amber-50/80 text-amber-900 ring-amber-200/80',
  results: 'bg-emerald-50/80 text-emerald-800 ring-emerald-200/80',
  full: 'bg-emerald-50/80 text-emerald-800 ring-emerald-200/80',
  partial: 'bg-amber-50/80 text-amber-900 ring-amber-200/80',
  not: 'bg-red-50/80 text-red-800 ring-red-200/80',
  na: 'bg-slate-50 text-slate-500 ring-slate-200/80',
  unmapped: 'bg-slate-50 text-slate-400 ring-slate-200/80',
  skipped: 'bg-white text-slate-400 ring-slate-300',
  mandatory: 'bg-rose-50/80 text-rose-800 ring-rose-200/80',
  scored: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  sent: 'bg-sky-50/80 text-sky-800 ring-sky-200/80',
  viewed: 'bg-violet-50/80 text-violet-800 ring-violet-200/80',
  quoted: 'bg-emerald-50/80 text-emerald-800 ring-emerald-200/80',
  declined: 'bg-slate-100 text-slate-600 ring-slate-200/80',
  expired: 'bg-red-50/80 text-red-800 ring-red-200/80',
  accepted: 'bg-emerald-700 text-white ring-emerald-700',
  not_selected: 'bg-slate-50 text-slate-500 ring-slate-200/80',
  selected: 'bg-amber-50/80 text-amber-900 ring-amber-300',
  issued: 'bg-slate-900 text-white ring-slate-900',
  error: 'bg-red-50/80 text-red-800 ring-red-200/80',
  warn: 'bg-amber-50/80 text-amber-900 ring-amber-200/80',
}

const LABEL = {
  full: 'Met',
  partial: 'Partial',
  not: 'Not met',
  na: 'Data not available',
  unmapped: 'Not covered',
  skipped: 'Not assessed',
  results: 'matched',
  sent: 'Sent',
  viewed: 'Viewed',
  quoted: 'Quoted',
  declined: 'Declined',
  expired: 'Expired',
  accepted: 'Accepted',
  not_selected: 'Not selected',
  selected: 'Selected (PO pending)',
  issued: 'PO issued',
}

export const Badge = ({ k, children }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${STATUS[k] || 'bg-slate-100 text-slate-700 ring-slate-200'}`}>
    {children || LABEL[k] || k}
  </span>
)

export const ScoreBar = ({ value }) => (
  <div className="flex items-center gap-2.5">
    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full transition-all duration-500 ${value >= 70 ? 'bg-emerald-600' : value >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
        style={{ width: `${value}%` }}
      />
    </div>
    <span className="w-8 text-right font-mono text-xs font-semibold tabular-nums text-slate-800">{Math.round(value)}</span>
  </div>
)

export const Steps = ({ status }) => {
  const steps = [['draft', 'Build'], ['review', 'Review'], ['results', 'Results']]
  const i = steps.findIndex(s => s[0] === status)
  return (
    <div className="flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-2.5 py-1 text-xs shadow-2xs">
      {steps.map(([k, l], j) => (
        <div key={k} className="flex items-center gap-1.5">
          {j > 0 && <div className={`h-px w-4 ${j <= i ? 'bg-blue-300' : 'bg-slate-200'}`} />}
          <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium transition ${
            j === i ? 'bg-[#2563EB] text-white' : j < i ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-400'
          }`}>
            <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold ${
              j === i ? 'bg-white/20 text-white' : j < i ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-500'
            }`}>
              {j < i ? <Check size={10} strokeWidth={3} /> : j + 1}
            </span>
            {l}
          </span>
        </div>
      ))}
    </div>
  )
}

export const Collapsible = ({ title, subtitle, right, defaultOpen = true, className = '', bodyClassName = 'p-6', children }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className={`card overflow-hidden ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left transition-colors hover:bg-slate-50/70"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
            {right}
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50/70 text-slate-500 transition-all group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-[#2563EB]">
          <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && <div className={`border-t border-slate-100 ${bodyClassName}`}>{children}</div>}
    </section>
  )
}
