// Structured tender understanding (AI-extracted for uploads, built from the fields for chat/template RFQs).
const FIELDS = [
  ['item', 'Item'], ['quantity', 'Quantity'], ['contract_period', 'Contract period'],
  ['delivery_location', 'Delivery location'], ['delivery_schedule', 'Delivery schedule'],
  ['payment_terms', 'Payment terms'], ['commercial_terms', 'Commercial terms'],
]

export default function Understanding({ u, summary }) {
  if (!u) return summary ? <p className="text-sm leading-relaxed text-slate-700">{summary}</p> : null
  const fields = FIELDS.filter(([k]) => u[k])
  return (
    <div className="space-y-5 text-sm">
      {summary && <p className="leading-relaxed text-slate-700">{summary}</p>}
      {fields.length > 0 && (
        <div className="grid gap-x-6 gap-y-3 rounded-xl border border-slate-200/70 bg-slate-50/50 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {fields.map(([k, l]) => (
            <div key={k}>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{l}</div>
              <div className="mt-0.5 text-[13px] font-semibold text-slate-900">{u[k]}</div>
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        {u.technical_specs?.length > 0 && (
          <Section title="Technical specs">
            <div className="space-y-2">{u.technical_specs.map((x, i) => <Row key={i} l={x.label} v={x.value} />)}</div>
          </Section>
        )}
        {u.key_dates?.length > 0 && (
          <Section title="Key dates">
            <div className="space-y-2">{u.key_dates.map((x, i) => <Row key={i} l={x.label} v={x.date} />)}</div>
          </Section>
        )}
        {u.documents_required?.length > 0 && (
          <Section title="Documents required">
            <ul className="space-y-1.5 text-xs text-slate-700">
              {u.documents_required.map((d, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
      {u.evaluation_basis && (
        <div className="rounded-xl border border-blue-100/90 bg-blue-50/50 px-4 py-2.5 text-xs leading-relaxed text-slate-700">
          <span className="font-semibold text-[#2563EB]">Evaluation: </span>{u.evaluation_basis}
        </div>
      )}
    </div>
  )
}

const Section = ({ title, children }) => (
  <div className="rounded-xl border border-slate-200/75 bg-slate-50/40 p-4">
    <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{title}</div>
    {children}
  </div>
)
const Row = ({ l, v }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-1.5 text-xs last:border-0 last:pb-0">
    <span className="shrink-0 text-slate-500">{l}</span>
    <span className="text-right font-medium text-slate-800">{v}</span>
  </div>
)
