import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Wrench, Camera, Star, Clock, MapPin, LogOut, Check, MessageCircle, Plus, Inbox, X } from 'lucide-react'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

// "Sub-category|min|max" — AI fair price estimates in ₹
const mk = (s) => s.split(';').map((x) => { const [n, a, b] = x.split('|'); return { n, min: +a, max: +b } })
const CATS = [
  { name: 'Vehicles & Punctures', emoji: '🛵', subs: mk('Bike / Scooter Tyre Puncture & Tube Fix|100|300;Car Tyre Puncture & Tubeless Repair|150|400;Car / Bike Battery Jumpstart or Replacement|300|1200;Brake Pad, Clutch & Chain Adjustment|250|800;Engine Oil Change & General Servicing|500|1800;Denting, Scratch Removal & Bumper Fix|800|3000') },
  { name: 'Doors, Locks & Carpentry', emoji: '🚪', subs: mk('Door Lock, Latch & Handle Repair/Replacement|300|750;Jammed Wooden Door Planing & Alignment|250|600;Broken or Squeaky Door Hinges Fix|200|500;Sliding Door & Glass Window Roller Track Repair|400|900;Cupboard, Drawer & Furniture Hinge Repair|250|650;Window Mosquito Mesh / Net Replacement|350|850') },
  { name: 'Water, Plumbing & RO Filtration', emoji: '🚰', subs: mk('RO Water Purifier Filter Change, Service & Leakage Fix|350|1200;Leaking Tap, Mixer or Shower Head Repair|200|500;Clogged Kitchen Sink or Bathroom Drain Cleaning|250|600;Toilet Flush Tank & Jet Spray Repair|300|750;Water Tank Overflow Valve & Main Pipe Leakage|350|900;Water Motor / Tullu Pump Repair & Installation|400|1100') },
  { name: 'Laptops, Mobiles & Electronics', emoji: '💻', subs: mk('Cracked Laptop Hinge & Body Repair|600|1500;Laptop Battery, Keyboard or Charging Port Fix|800|2500;Laptop Overheating, Fan Cleaning & Thermal Paste|400|800;Mobile Screen, Battery or Speaker Repair|700|2800;Wi-Fi Router, Printer or Desktop Setup/Troubleshooting|300|700') },
  { name: 'Electrical & Home Appliances', emoji: '⚡', subs: mk('Ceiling Fan Regulator, Capacitor or Motor Repair|200|600;Burnt Switchboard, Socket or MCB Trip Fix|200|550;Inverter & Home Battery Connection Issue|300|800;AC Gas Refill, Water Leakage or General Servicing|500|2200;Washing Machine, Refrigerator or Microwave Repair|450|1600') },
]
const ETAS = ['Within 45 mins', 'Within 1 hour', 'Today, 4:00 PM', 'Today, 6:00 PM', 'Tomorrow, 10:00 AM']
const inr = (n) => '₹' + Number(n).toLocaleString('en-IN')
const priced = (n, urgent) => (urgent ? Math.round((n * 1.3) / 50) * 50 : n)
const wa = (p) => { const d = (p || '').replace(/\D/g, ''); return `https://wa.me/${d.length === 10 ? '91' + d : d}` }

const btn = 'w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 disabled:opacity-50'
const inp = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600'
const Field = ({ label, children }) => (<label className="block"><span className="block text-xs font-semibold text-slate-500 mb-1">{label}</span>{children}</label>)
const UrgentBadge = () => (<span className="inline-block rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-white">URGENT • 1 HR</span>)

function Estimate({ min, max, urgent }) {
  if (min == null) return null
  return (
    <div className="rounded-xl bg-blue-50 px-3 py-2.5">
      <div className="text-[11px] font-semibold text-blue-600">✨ AI Fair Price Estimate</div>
      <div className="text-sm font-bold text-slate-900">Estimated fair range: {inr(min)} – {inr(max)}</div>
      {urgent && <div className="text-xs text-amber-700 mt-0.5">Includes +30% Express Priority Fee</div>}
    </div>
  )
}

function Auth() {
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ password: '', full_name: '', phone_number: '', role: 'customer', specialty: CATS[0].name })
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const u = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const submit = async (e) => {
    e.preventDefault(); setMsg('')
    const cleanPhone = f.phone_number.replace(/\D/g, '')
    if (cleanPhone.length !== 10) return setMsg('Enter a valid 10-digit mobile number.')
    setBusy(true)
    const email = `${cleanPhone}@snapquote.local`
    const password = f.password
    const { data, error } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { full_name: f.full_name.trim(), phone_number: cleanPhone, role: f.role, specialty: f.role === 'technician' ? f.specialty : null } } })
    if (error) setMsg(error.message === 'Invalid login credentials' ? 'Wrong mobile number or PIN.' : error.message)
    else if (mode === 'signup' && !data.session) setMsg('Account created, but Supabase is still asking for email confirmation. Turn off "Confirm email" in Authentication settings, then log in.')
    setBusy(false)
  }
  return (
    <form onSubmit={submit} className="p-6 space-y-4">
      <div className="flex items-center gap-2"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600"><Wrench size={22} color="#fff" /></div><span className="text-2xl font-extrabold text-slate-900">SnapQuote</span></div>
      <p className="text-sm">Post a photo of what’s broken. Local technicians send flat-rate bids.</p>
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-bold">
        {['login', 'signup'].map((m) => (<button type="button" key={m} onClick={() => { setMode(m); setMsg('') }} className={`rounded-lg py-2 ${mode === m ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>{m === 'login' ? 'Log in' : 'Sign up'}</button>))}
      </div>
      {mode === 'signup' && (
        <div className="grid grid-cols-2 gap-2">
          {[['customer', 'Customer'], ['technician', 'Technician']].map(([r, l]) => (<button type="button" key={r} onClick={() => u('role', r)} className={`rounded-xl border-2 p-3 text-sm font-bold ${f.role === r ? 'border-blue-600 text-slate-900' : 'border-slate-200 text-slate-500'}`}>{l}</button>))}
        </div>
      )}
      {mode === 'signup' && <Field label="Full Name"><input required className={inp} value={f.full_name} onChange={(e) => u('full_name', e.target.value)} /></Field>}
      <Field label="10-Digit Mobile Number"><input required type="tel" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" className={inp} placeholder="9876543210" value={f.phone_number} onChange={(e) => u('phone_number', e.target.value.replace(/\D/g, ''))} /></Field>
      {mode === 'signup' && f.role === 'technician' && (<Field label="Primary specialty"><select className={inp} value={f.specialty} onChange={(e) => u('specialty', e.target.value)}>{CATS.map((c) => <option key={c.name}>{c.name}</option>)}</select></Field>)}
      <Field label="6-Digit PIN (minimum 6 characters)"><input required type="password" inputMode="numeric" minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className={inp} value={f.password} onChange={(e) => u('password', e.target.value)} /></Field>
      {msg && <p className="text-sm rounded-lg bg-amber-50 text-amber-800 p-3">{msg}</p>}
      <button className={btn} disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
    </form>
  )
}

function Contact({ requestId }) {
  const [phone, setPhone] = useState(null)
  useEffect(() => { supabase.rpc('get_contact_phone', { p_request_id: requestId }).then(({ data }) => setPhone(data)) }, [requestId])
  if (!phone) return null
  return (<a href={wa(phone)} target="_blank" rel="noreferrer" className={btn + ' !bg-green-600 hover:!bg-green-700'}><MessageCircle size={16} /> Chat on WhatsApp</a>)
}

function PostForm({ uid, toast, onDone }) {
  const E = { cat: 0, sub: 0, title: '', desc: '', loc: '', urgent: false, file: null }
  const [f, setF] = useState(E); const [busy, setBusy] = useState(false)
  const u = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const cat = CATS[f.cat]; const sub = cat.subs[f.sub]
  const min = priced(sub.min, f.urgent), max = priced(sub.max, f.urgent)
  const preview = f.file ? URL.createObjectURL(f.file) : null
  const pick = (e) => { const p = e.target.files[0]; if (!p) return; if (!/^image\/(jpeg|png|webp)$/.test(p.type)) return toast('Use a JPG, PNG or WebP photo.'); u('file', p) }
  const post = async () => {
    setBusy(true)
    try {
      let image_url = null
      if (f.file) {
        const path = `${uid}/${Date.now()}-${f.file.name.replace(/[^\w.-]/g, '_')}`
        const up = await supabase.storage.from('repair-photos').upload(path, f.file, { contentType: f.file.type })
        if (up.error) throw up.error
        image_url = supabase.storage.from('repair-photos').getPublicUrl(path).data.publicUrl
      }
      const { error } = await supabase.from('repair_requests').insert({ customer_id: uid, category: cat.name, sub_category: sub.n, title: f.title, description: f.desc || null, location: f.loc, image_url, is_urgent: f.urgent, estimated_min_price: min, estimated_max_price: max })
      if (error) throw error
      setF(E); toast('Request posted. Technicians can see it now.'); onDone()
    } catch (e) { toast(e.message) }
    setBusy(false)
  }
  return (
    <div className="p-4"><div className={`space-y-4 rounded-2xl p-4 border-2 ${f.urgent ? 'border-red-500 bg-amber-50 ring-4 ring-amber-200' : 'border-slate-200 bg-white'}`}>
      <h1 className="text-xl font-extrabold text-slate-900">What needs fixing?</h1>
      <Field label="Step 1: Category"><div className="flex flex-wrap gap-2">{CATS.map((c, i) => (<button type="button" key={c.name} onClick={() => setF((s) => ({ ...s, cat: i, sub: 0 }))} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${f.cat === i ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-600'}`}>{c.emoji} {c.name}</button>))}</div></Field>
      <Field label="Step 2: Sub-category"><select className={inp} value={f.sub} onChange={(e) => u('sub', +e.target.value)}>{cat.subs.map((s, i) => <option key={s.n} value={i}>{s.n}</option>)}</select></Field>
      <Field label="Photo"><label className="flex min-h-24 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-sm font-semibold text-slate-500">
        {preview ? <img src={preview} alt="Preview" className="max-h-52 w-full object-cover" /> : <span className="flex items-center gap-2 py-8"><Camera size={20} /> Take a photo or choose from gallery</span>}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} /></label></Field>
      <Field label="Issue title"><input className={inp} value={f.title} onChange={(e) => u('title', e.target.value)} placeholder="e.g. Rear tyre puncture" /></Field>
      <Field label="Brief description"><textarea rows={3} className={inp} value={f.desc} onChange={(e) => u('desc', e.target.value)} /></Field>
      <Field label="Neighborhood / area"><input className={inp} value={f.loc} onChange={(e) => u('loc', e.target.value)} placeholder="e.g. Shastri Nagar, Meerut" /></Field>
      <button type="button" role="switch" aria-checked={f.urgent} onClick={() => u('urgent', !f.urgent)} className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 p-3 text-left text-sm font-extrabold ${f.urgent ? 'border-red-600 bg-red-50 text-red-800' : 'border-slate-200 text-slate-900'}`}>
        <span>🚨 Emergency / Urgent (Technician within 1 Hour)</span>
        <span className={`relative h-6 w-11 shrink-0 rounded-full ${f.urgent ? 'bg-red-600' : 'bg-slate-400'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${f.urgent ? 'left-[22px]' : 'left-0.5'}`} /></span>
      </button>
      <Estimate min={min} max={max} urgent={f.urgent} />
      <button className={btn} disabled={busy || !f.title || !f.loc} onClick={post}><Plus size={16} /> {busy ? 'Posting…' : 'Post Repair Request'}</button>
    </div></div>
  )
}

function Card({ j, children }) {
  return (
    <div className={`space-y-3 rounded-2xl border bg-white p-4 ${j.is_urgent ? 'border-red-300' : 'border-slate-200'}`}>
      <div className="flex gap-3">
        {j.image_url ? <img src={j.image_url} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" /> : <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-blue-50 text-3xl">{CATS.find((c) => c.name === j.category)?.emoji || '🔧'}</div>}
        <div className="min-w-0 space-y-1">
          <div className="font-bold text-slate-900">{j.title}</div>
          <div className="flex flex-wrap items-center gap-1.5">{j.is_urgent && <UrgentBadge />}<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">{j.sub_category}</span></div>
          <div className="flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} /> {j.location}</div>
        </div>
      </div>
      {children}
    </div>
  )
}

function Dashboard({ uid, reqs, profs, toast, goPost }) {
  const mine = reqs.filter((r) => r.customer_id === uid).sort((a, b) => b.is_urgent - a.is_urgent || new Date(b.created_at) - new Date(a.created_at))
  const act = async (fn, args, ok) => { const { error } = await supabase.rpc(fn, args); toast(error ? error.message : ok) }
  if (!mine.length) return (<div className="p-8 text-center"><Inbox className="mx-auto text-slate-400" size={36} /><p className="mt-3 font-bold text-slate-900">No requests yet</p><button className={btn + ' mt-4'} onClick={goPost}>Post a request</button></div>)
  return (
    <div className="space-y-4 p-4">{mine.map((j) => (
      <Card key={j.id} j={j}>
        <div className="text-xs font-bold">{j.status === 'open' ? <span className="text-blue-600">{j.bids.length ? `${j.bids.length} bid(s)` : 'Waiting for bids'}</span> : j.status === 'booked' ? <span className="text-amber-700">Booked — Technician En Route</span> : <span className="text-green-700">Completed</span>}</div>
        {j.bids.filter((b) => j.status === 'open' || b.is_accepted).map((b) => {
          const p = profs[b.technician_id] || {}
          return (
            <div key={b.id} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-start justify-between"><div><div className="text-sm font-bold text-slate-900">{b.technician_name}</div><div className="flex items-center gap-2 text-xs text-slate-500"><Star size={12} className="fill-amber-400 text-amber-400" />{p.rating ?? 4.8} · {p.completed_jobs ?? 0} jobs completed</div></div><div className="text-lg font-extrabold text-slate-900">{inr(b.quoted_price)}</div></div>
              <div className="flex items-center gap-1.5 text-xs font-semibold"><Clock size={13} /> Arrives {b.eta}</div>
              {b.note && <p className="text-sm">“{b.note}”</p>}
              {j.status === 'open' && <button className={btn} onClick={() => act('accept_bid', { p_bid_id: b.id }, 'Bid accepted. Technician is on the way.')}>Accept Bid</button>}
            </div>
          )
        })}
        {j.status === 'booked' && (<><Contact requestId={j.id} /><button className={btn + ' !bg-slate-900'} onClick={() => act('complete_job', { p_request_id: j.id }, 'Job marked complete.')}><Check size={16} /> Mark Complete</button></>)}
        {j.status === 'completed' && <Contact requestId={j.id} />}
      </Card>))}
    </div>
  )
}

function TechFeed({ me, reqs, toast }) {
  const [tab, setTab] = useState('All'); const [q, setQ] = useState(null)
  const mine = (j) => j.bids.find((b) => b.technician_id === me.id)
  const list = reqs.filter((j) => (j.status === 'open' || mine(j)?.is_accepted) && (tab === 'All' || j.category === tab))
    .sort((a, b) => (b.status === 'open') - (a.status === 'open') || b.is_urgent - a.is_urgent || new Date(b.created_at) - new Date(a.created_at))
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-extrabold text-slate-900">Job feed</h1>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">{['All', ...CATS.map((c) => c.name)].map((t) => (<button key={t} onClick={() => setTab(t)} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${tab === t ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600'}`}>{t}</button>))}</div>
      {!list.length && <p className="py-8 text-center text-sm text-slate-500">No jobs here right now. New ones appear live.</p>}
      {list.map((j) => { const b = mine(j); return (
        <Card key={j.id} j={j}>
          <p className="text-sm">{j.description}</p>
          <Estimate min={j.estimated_min_price} max={j.estimated_max_price} urgent={j.is_urgent} />
          {b ? (<><div className={`rounded-xl py-3 text-center text-sm font-bold ${b.is_accepted ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'}`}>{b.is_accepted ? 'You’re booked: ' : 'Quote sent: '}{inr(b.quoted_price)}</div>{b.is_accepted && <Contact requestId={j.id} />}</>) : <button className={btn} onClick={() => setQ(j)}>Send Quote</button>}
        </Card>) })}
      {q && <QuoteSheet job={q} me={me} toast={toast} onClose={() => setQ(null)} />}
    </div>
  )
}

function QuoteSheet({ job, me, toast, onClose }) {
  const [f, setF] = useState({ price: '', eta: job.is_urgent ? 'Within 45 mins' : 'Today, 4:00 PM', note: '' })
  const send = async () => {
    const { error } = await supabase.from('bids').insert({ request_id: job.id, technician_id: me.id, technician_name: me.full_name, quoted_price: +f.price, eta: f.eta, note: f.note || null })
    toast(error ? error.message : 'Quote sent. The customer sees it instantly.'); if (!error) onClose()
  }
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50" onClick={onClose}>
      <div className="w-full max-w-[430px] space-y-3 rounded-t-3xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between"><div><div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">Send a quote {job.is_urgent && <UrgentBadge />}</div><div className="text-sm text-slate-500">{job.title}</div></div><button onClick={onClose} aria-label="Close"><X size={22} /></button></div>
        <Estimate min={job.estimated_min_price} max={job.estimated_max_price} urgent={job.is_urgent} />
        <Field label="Flat-rate price (₹)"><input type="number" inputMode="numeric" className={inp} value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
        <Field label="Earliest availability"><select className={inp} value={f.eta} onChange={(e) => setF({ ...f, eta: e.target.value })}>{ETAS.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Message"><textarea rows={3} className={inp} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
        <button className={btn} disabled={!(+f.price > 0)} onClick={send}>Submit Quote</button>
      </div>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(undefined); const [me, setMe] = useState(null)
  const [reqs, setReqs] = useState([]); const [profs, setProfs] = useState({})
  const [tab, setTab] = useState('post'); const [toastMsg, setToastMsg] = useState('')
  const toast = (m) => { setToastMsg(m); setTimeout(() => setToastMsg(''), 3000) }
  const uid = session?.user?.id

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  const load = useCallback(async () => {
    const [r, p] = await Promise.all([supabase.from('repair_requests').select('*, bids(*)').order('created_at', { ascending: false }), supabase.from('public_profiles').select('*')])
    setReqs(r.data || []); setProfs(Object.fromEntries((p.data || []).map((x) => [x.id, x])))
  }, [])

  useEffect(() => {
    if (!uid) { setMe(null); setReqs([]); return }
    supabase.from('profiles').select('*').eq('id', uid).single().then(({ data }) => setMe(data))
    load()
    const ch = supabase.channel('snapquote-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'repair_requests' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bids' }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [uid, load])

  const tech = me?.role === 'technician'
  const bidN = me && !tech ? reqs.filter((r) => r.customer_id === uid && r.status === 'open').reduce((n, r) => n + r.bids.length, 0) : 0
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-white sm:my-4 sm:min-h-[760px] sm:overflow-hidden sm:rounded-3xl sm:border sm:border-slate-200">
      {session === undefined ? <p className="p-6 text-sm text-slate-500">Loading…</p> : !session ? <Auth /> : !me ? <p className="p-6 text-sm text-slate-500">Loading your profile…</p> : (<>
        <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2"><div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600"><Wrench size={17} color="#fff" /></div><span className="text-lg font-extrabold text-slate-900">SnapQuote</span></div>
          <div className="flex items-center gap-2"><div className="text-right leading-tight"><div className="max-w-28 truncate text-xs font-bold text-slate-900">{me.full_name}</div><div className="text-[11px] text-slate-500">{tech ? me.specialty : 'Customer'}</div></div>
            <button onClick={() => supabase.auth.signOut()} aria-label="Sign out" className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-500"><LogOut size={16} /></button></div>
        </header>
        <main className="flex-1 pb-20">
          {tech ? <TechFeed me={me} reqs={reqs} toast={toast} /> : tab === 'post' ? <PostForm uid={uid} toast={toast} onDone={() => { setTab('dash'); load() }} /> : <Dashboard uid={uid} reqs={reqs} profs={profs} toast={toast} goPost={() => setTab('post')} />}
        </main>
        {!tech && (<nav className="sticky bottom-0 flex border-t border-slate-200 bg-white">
          {[['post', Plus, 'Post Request'], ['dash', Inbox, 'My Requests & Bids']].map(([k, I, l]) => (<button key={k} onClick={() => setTab(k)} className={`relative flex flex-1 flex-col items-center gap-1 py-3 text-xs font-bold ${tab === k ? 'text-blue-600' : 'text-slate-500'}`}><I size={20} />{l}{k === 'dash' && bidN > 0 && <span className="absolute left-[58%] top-1.5 rounded-full bg-blue-600 px-1.5 text-[10px] text-white">{bidN}</span>}</button>))}
        </nav>)}
      </>)}
      {toastMsg && <div role="status" className="fixed bottom-24 left-1/2 z-[60] max-w-[90%] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white">{toastMsg}</div>}
    </div>
  )
}
