import { Component, useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Plus } from 'lucide-react'
import { api, getSession, setSession } from './api'
import Login from './pages/Login.jsx'
import Home from './pages/Home.jsx'
import NewRfq from './pages/NewRfq.jsx'
import Builder from './pages/Builder.jsx'
import Review from './pages/Review.jsx'
import Results from './pages/Results.jsx'
import SellerDetail from './pages/SellerDetail.jsx'
import RfqRedirect from './pages/RfqRedirect.jsx'
import QuoteEvaluation from './pages/QuoteEvaluation.jsx'
import QuoteEvalRfq from './pages/QuoteEvalRfq.jsx'
import QuoteRequests from './pages/seller/QuoteRequests.jsx'
import QuoteRequest from './pages/seller/QuoteRequest.jsx'
import PurchaseOrder from './pages/PurchaseOrder.jsx'
import Profile from './pages/Profile.jsx'
import PurchaseOrders from './pages/seller/PurchaseOrders.jsx'
import PurchaseOrderView from './pages/seller/PurchaseOrderView.jsx'
import CapabilityProfile from './pages/seller/CapabilityProfile.jsx'
import FIDashboard from './pages/FIDashboard.jsx'

export default function App() {
  const [session, setS] = useState(getSession)
  const nav = useNavigate()
  const loc = useLocation()
  const logout = () => { setSession(null); setS(null); nav('/') }
  const role = session?.role
  const buyer = role === 'buyer'
  const fi = role === 'fi'
  const seller = role === 'seller'

  // supplier notification: unread purchase orders, refreshed on every page change
  const [unread, setUnread] = useState(0)
  const refreshUnread = () => api.get('/seller/pos').then(r => setUnread(r.filter(x => x.unread).length)).catch(() => {})
  useEffect(() => { if (session?.role === 'seller') refreshUnread() }, [session, loc.pathname])  // eslint-disable-line react-hooks/exhaustive-deps

  // active-tab helper: "/" matches exactly, other paths match by prefix (e.g. /quotes/123 keeps "Quote Evaluation" active)
  const p = loc.pathname
  const isActive = (to, also = []) => (to === '/' ? p === '/' || also.some(a => p.startsWith(a)) : p.startsWith(to))
  const navCls = (active) => `nav-link ${active ? (fi ? 'nav-link-active-fi' : 'nav-link-active') : ''}`
  const brandBg = fi
    ? 'bg-gradient-to-b from-violet-500 to-violet-700 shadow-[0_2px_8px_rgba(124,58,237,0.28),inset_0_1px_0_rgba(255,255,255,0.25)]'
    : seller
      ? 'bg-gradient-to-b from-emerald-500 to-emerald-700 shadow-[0_2px_8px_rgba(5,150,105,0.28),inset_0_1px_0_rgba(255,255,255,0.25)]'
      : 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] shadow-[0_2px_8px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.25)]'
  const dot = fi ? 'bg-violet-600' : seller ? 'bg-emerald-600' : 'bg-[#2563EB]'
  const initials = (session?.name || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-6 py-3 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${brandBg} text-xs font-bold tracking-tight text-white shadow-sm`}>CX</span>
            <span className="leading-tight">
              <span className="block font-[var(--font-display)] text-[16px] font-bold tracking-tight text-[#2563EB]">CapabilityX</span>
              <span className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400">
                <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                {seller ? 'Supplier Portal' : fi ? 'Financial Institution Workspace' : 'Supplier Capability Match'}
              </span>
            </span>
          </Link>
          {session && (
            <div className="flex flex-wrap items-center gap-1 text-sm">
              {buyer && <>
                <Link to="/" className={navCls(isActive('/', ['/rfq']))}>My RFQs</Link>
                <Link to="/quotes" className={navCls(isActive('/quotes'))}>Quote Evaluation</Link>
                <Link to="/profile" className={navCls(isActive('/profile'))}>Profile</Link>
                <Link to="/new" className="btn-primary ml-2"><Plus size={14} />New RFQ</Link>
              </>}
              {seller && <>
                <Link to="/" className={navCls(isActive('/', ['/requests']))}>Quote Requests</Link>
                <Link to="/pos" className={navCls(isActive('/pos'))}>Purchase Orders
                  {unread > 0 && <span className="rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white" title={`${unread} new purchase order${unread > 1 ? 's' : ''}`}>{unread}</span>}</Link>
                <Link to="/capability" className={navCls(isActive('/capability'))}>Capability Data Points</Link>
              </>}
              {fi && <>
                <Link to="/" className={navCls(isActive('/'))}>SME Network</Link>
                <Link to="/capability" className={navCls(isActive('/capability'))}>Capability Data Points</Link>
              </>}
              <div className="ml-3 flex items-center gap-2.5 border-l border-slate-200 pl-4">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${brandBg} text-xs font-semibold text-white shadow-xs`}>{initials}</span>
                <span className="hidden leading-tight sm:block">
                  <span className="block text-xs font-semibold text-slate-800">{session.name}</span>
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">{buyer ? 'Buyer' : fi ? 'FI' : 'Supplier'}</span>
                </span>
                <button className="ml-0.5 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-red-600" title="Sign out" onClick={logout}><LogOut size={15} /></button>
              </div>
            </div>
          )}
        </div>
      </header>
      <main key={loc.pathname} className="animate-fade-in mx-auto max-w-[1480px] px-6 py-7 lg:px-8">
        <PageErrorBoundary key={loc.pathname}>
        {!session ? (
          <Login onLogin={(s) => { setS(s); nav('/') }} />
        ) : buyer ? (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/new" element={<NewRfq />} />
            <Route path="/rfq/:id" element={<RfqRedirect />} />
            <Route path="/rfq/:id/build" element={<Builder />} />
            <Route path="/rfq/:id/review" element={<Review />} />
            <Route path="/rfq/:id/results" element={<Results />} />
            <Route path="/rfq/:id/sellers/:sid" element={<SellerDetail />} />
            <Route path="/quotes" element={<QuoteEvaluation />} />
            <Route path="/quotes/:id" element={<QuoteEvalRfq />} />
            <Route path="/quotes/:id/po" element={<PurchaseOrder />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/capability" element={<CapabilityProfile />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        ) : fi ? (
          <Routes>
            <Route path="/" element={<FIDashboard fiName={session.name} />} />
            <Route path="/capability" element={<CapabilityProfile />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/" element={<QuoteRequests />} />
            <Route path="/capability" element={<CapabilityProfile />} />
            <Route path="/requests/:qid" element={<QuoteRequest />} />
            <Route path="/pos" element={<PurchaseOrders />} />
            <Route path="/pos/:pid" element={<PurchaseOrderView onRead={refreshUnread} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        )}
        </PageErrorBoundary>
      </main>
    </div>
  )
}

// A render error in one page shows a message instead of blanking the app; keyed on the path, so
// navigating (or Back) resets it.
class PageErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="card p-6 text-sm">
        <p className="font-medium text-red-700">This page hit an error and couldn't be shown.</p>
        <p className="mt-1 text-slate-500">{String(this.state.error.message || this.state.error)}</p>
      </div>
    )
  }
}
