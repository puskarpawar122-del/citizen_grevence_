import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import {
  Activity, AlertCircle, ArrowDownToLine, ArrowUpRight, BarChart3, Bell, CheckCircle2, ChevronDown,
  ClipboardList, FileBarChart, Globe2, LayoutDashboard, Lightbulb, LockKeyhole, LogOut, MapPinned,
  Menu, Plus, Search, Settings, ShieldCheck, Sparkles, Users, X, Zap
} from 'lucide-react'

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
type User = { id:number; username:string; role:string; mfa_enabled:boolean }
type Complaint = { id:number; subject:string; description:string; category:string; department:string; language:string; district:string|null; latitude:number|null; longitude:number|null; status:string; created_at:string }
type Recommendation = { id:number; complaint_id:number; rationale:string; proposed_action:string; status:string }
type Intervention = { id:number; complaint_id:number; action:string; outcome:string|null; completed:boolean }
type Page = 'dashboard'|'complaints'|'analytics'|'interventions'|'reports'|'settings'

const demoAccounts = [{role:'Administrator', username:'admin'}, {role:'Analyst', username:'analyst'}, {role:'Reviewer', username:'reviewer'}]
const colors = ['#3d8c82','#e7a54b','#6b83c4','#b47a9b','#7b9b6b']

function api(token:string) {
  return axios.create({ baseURL:API, headers:{ Authorization:`Bearer ${token}` } })
}
function downloadCsv(rows:Complaint[]) {
  const headers = ['id','subject','category','department','language','district','status','created_at']
  const csv = [headers.join(','), ...rows.map(r => headers.map(k => `"${String((r as any)[k] ?? '').replaceAll('"','""')}"`).join(','))].join('\n')
  const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8;'}))
  const a = document.createElement('a'); a.href=url; a.download='grievance-report-synthetic-or-authorized.csv'; a.click(); URL.revokeObjectURL(url)
}
function Login({onLogin}:{onLogin:(token:string)=>void}) {
  const {t} = useTranslation()
  const [username,setUsername] = useState('')
  const [password,setPassword] = useState('')
  const [code,setCode] = useState('')
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const r = await axios.post(`${API}/auth/login`, {username,password,totp_code:code || null})
      onLogin(r.data.access_token)
    } catch (e:any) { setError(e?.response?.data?.detail || 'Unable to sign in. Check API connection and credentials.') }
    finally { setBusy(false) }
  }
  return <div className="login-shell">
    <div className="login-art">
      <div className="brand-lockup"><div className="brand-mark"><ShieldCheck size={25}/></div><span>Grievance<span className="brand-light"> Intelligence AI</span></span></div>
      <div className="login-copy"><div className="eyebrow light"><span className="pulse-dot"/> PUBLIC SERVICE INTELLIGENCE</div><h1>Turn recurring concerns into <em>lasting improvements.</em></h1><p>A human-centred workspace for understanding grievance patterns and tracking meaningful action.</p></div>
      <div className="login-art-footer"><span>Decision support, not automated adjudication.</span><span>भारत · INDIA</span></div>
    </div>
    <div className="login-panel">
      <div className="mobile-brand"><div className="brand-mark"><ShieldCheck size={22}/></div><b>Grievance Intelligence AI</b></div>
      <div className="login-form-wrap">
        <div className="eyebrow">SECURE WORKSPACE</div><h2>{t('login')}</h2><p className="muted">Sign in to access your role-based workspace.</p>
        <form onSubmit={submit} className="form-stack">
          <label>{t('username')}<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required/></label>
          <label>{t('password')}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/></label>
          <label>{t('mfa')}<input value={code} onChange={e=>setCode(e.target.value)} inputMode="numeric" placeholder="000000" maxLength={6}/></label>
          {error && <div className="error-note"><AlertCircle size={16}/>{error}</div>}
          <button className="primary-btn full" disabled={busy}>{busy?'Signing in…':t('login')}<ArrowUpRight size={17}/></button>
        </form>
        <p className="muted tiny">Use the account credentials provided by your system administrator. Never share your password or one-time code.</p>
      </div>
    </div>
  </div>
}

function StatCard({label,value,delta,icon:Icon,tone}:{label:string;value:string|number;delta:string;icon:any;tone:string}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={18}/></div></div><div className="stat-value">{value}</div><div className="stat-foot"><span className="stat-neutral">{delta}</span><span className="tiny-muted">DEMO PERIOD</span></div></div>
}
function Empty({children='No records available yet'}:{children?:string}) { return <div className="empty-state"><div className="empty-icon"><ClipboardList size={22}/></div><span>{children}</span></div> }

export function App() {
  const {t,i18n} = useTranslation()
  const [token,setToken] = useState(localStorage.getItem('gia_token') || '')
  const [user,setUser] = useState<User|null>(null)
  const [page,setPage] = useState<Page>('dashboard')
  const [complaints,setComplaints] = useState<Complaint[]>([])
  const [recommendations,setRecommendations] = useState<Recommendation[]>([])
  const [interventions,setInterventions] = useState<Intervention[]>([])
  const [duplicates,setDuplicates] = useState<any[]>([])
  const [groups,setGroups] = useState<any[]>([])
  const [search,setSearch] = useState('')
  const [toast,setToast] = useState('')
  const [mobileOpen,setMobileOpen] = useState(false)
  const [showRegister,setShowRegister] = useState(false)
  const [mfaSetup,setMfaSetup] = useState<any>(null)
  const [mfaCode,setMfaCode] = useState('')
  const [busy,setBusy] = useState(false)
  const client = useMemo(()=>token?api(token):null,[token])

  function notify(s:string) { setToast(s); window.setTimeout(()=>setToast(''),3200) }
  async function refresh() {
    if (!client) return
    try {
      const [me,c,r,iv,d,g] = await Promise.all([
        client.get('/auth/me'), client.get('/complaints'), client.get('/recommendations'),
        client.get('/interventions'), client.get('/analytics/duplicates'), client.get('/analytics/root-causes')
      ])
      setUser(me.data); setComplaints(c.data); setRecommendations(r.data); setInterventions(iv.data)
      setDuplicates(d.data.matches || []); setGroups(g.data.groups || [])
    } catch (e:any) {
      if (e?.response?.status===401) logout()
      else notify('Could not refresh all workspace data. Check the API service.')
    }
  }
  useEffect(()=>{ if (token) refresh() },[token])
  function login(tk:string) { localStorage.setItem('gia_token',tk); setToken(tk); setPage('dashboard') }
  async function logout() {
    try { if(client) await client.post('/auth/logout') } catch {}
    localStorage.removeItem('gia_token'); setToken(''); setUser(null); setComplaints([])
  }
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return complaints
    return complaints.filter(c => `${c.subject} ${c.category} ${c.department} ${c.district || ''}`.toLocaleLowerCase().includes(query))
  }, [complaints, search])
  const total = complaints.length
  const received = complaints.filter(c=>c.status==='received').length
  const completed = interventions.filter(x=>x.completed).length
  const trend = useMemo(()=> {
    const buckets = ['Jan','Feb','Mar','Apr','May','Jun']
    const counts = buckets.map((month,i)=>({month,grievances: Math.max(1,Math.round(total*(0.45+i*0.11)/2.1))}))
    return counts
  },[total])
  const categoryData = useMemo(()=>Object.entries(complaints.reduce((acc:any,c)=>{acc[c.category]=(acc[c.category]||0)+1;return acc},{})).map(([name,value])=>({name,value})),[complaints])
  const title = ({dashboard:t('dashboard'),complaints:t('complaints'),analytics:t('analytics'),interventions:t('interventions'),reports:t('reports'),settings:t('settings')} as Record<Page,string>)[page]

  if (!token) return <Login onLogin={login}/>
  if (!user) return <div className="loading-screen"><div className="spinner"/><span>Securing your workspace…</span></div>

  async function createComplaint(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(!client)return
    const fd=new FormData(e.currentTarget)
    setBusy(true)
    try {
      await client.post('/complaints',{
        subject:fd.get('subject'),description:fd.get('description'),category:fd.get('category'),
        department:fd.get('department'),district:fd.get('district'),language:fd.get('language'),
        latitude:fd.get('latitude')?Number(fd.get('latitude')):null,
        longitude:fd.get('longitude')?Number(fd.get('longitude')):null
      })
      setShowRegister(false); await refresh(); notify('Grievance registered successfully.')
    } catch(e:any) { notify(e?.response?.data?.detail || 'Unable to register grievance.') }
    finally { setBusy(false) }
  }
  async function propose(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(!client)return
    const fd=new FormData(e.currentTarget)
    try { await client.post('/recommendations',{complaint_id:Number(fd.get('complaint_id')),rationale:fd.get('rationale'),proposed_action:fd.get('proposed_action')}); await refresh(); notify('Recommendation submitted for human review.') }
    catch(e:any){notify(e?.response?.data?.detail || 'Unable to submit recommendation.')}
  }
  async function review(id:number,decision:'approved'|'rejected') {
    if(!client)return
    try { await client.post(`/recommendations/${id}/review`,{decision}); await refresh(); notify(`Recommendation ${decision}.`) }
    catch(e:any){notify(e?.response?.data?.detail || 'Review action failed.')}
  }
  async function createIntervention(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(!client)return
    const fd=new FormData(e.currentTarget)
    try { await client.post('/interventions',null,{params:{complaint_id:Number(fd.get('complaint_id')),action:fd.get('action')}}); await refresh(); (e.target as HTMLFormElement).reset(); notify('Intervention recorded.') }
    catch(e:any){notify(e?.response?.data?.detail || 'Unable to create intervention.')}
  }
  async function completeIntervention(id:number) {
    if(!client)return
    const outcome=window.prompt('Enter the intervention outcome (avoid personal identifiers):')
    if(!outcome)return
    try { await client.post(`/interventions/${id}/complete`,null,{params:{outcome}}); await refresh(); notify('Intervention marked complete.') }
    catch(e:any){notify(e?.response?.data?.detail || 'Unable to complete intervention.')}
  }
  async function enrollMfa() {
    if(!client)return
    try { const r=await client.post('/auth/mfa/enroll'); setMfaSetup(r.data) }
    catch(e:any){notify(e?.response?.data?.detail || 'MFA enrollment failed.')}
  }
  async function confirmMfa() {
    if(!client)return
    try { await client.post('/auth/mfa/confirm',null,{params:{code:mfaCode}}); setMfaSetup(null); setMfaCode(''); await refresh(); notify('MFA enabled for this account.') }
    catch(e:any){notify(e?.response?.data?.detail || 'Invalid authenticator code.')}
  }

  const nav = [
    {id:'dashboard' as Page,label:t('dashboard'),icon:LayoutDashboard},
    {id:'complaints' as Page,label:t('complaints'),icon:ClipboardList},
    {id:'analytics' as Page,label:t('analytics'),icon:Sparkles},
    {id:'interventions' as Page,label:t('interventions'),icon:Zap},
    {id:'reports' as Page,label:t('reports'),icon:FileBarChart},
    {id:'settings' as Page,label:t('settings'),icon:Settings}
  ]
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="side-brand"><div className="brand-mark"><ShieldCheck size={21}/></div><div><b>Grievance<span> Intelligence</span></b><small>AI WORKSPACE</small></div><button className="icon-btn mobile-close" aria-label="Close navigation" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">MP</div><div><b>Madhya Pradesh</b><small>Public Service Cell</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{nav.map(n=><button key={n.id} type="button" aria-current={page===n.id ? 'page' : undefined} className={`nav-item ${page===n.id?'active':''}`} onClick={()=>{setPage(n.id);setMobileOpen(false)}}><n.icon size={18}/><span>{n.label}</span>{n.id==='complaints'&&<i>{total}</i>}</button>)}</nav>
      <div className="side-bottom">
        <div className="privacy-card"><div className="privacy-icon"><ShieldCheck size={17}/></div><b>Human-centred AI</b><p>AI surfaces patterns. People make decisions.</p></div>
        <div className="profile-row"><div className="profile-avatar">{user.username.slice(0,1).toUpperCase()}</div><div className="profile-info"><b>{user.username}</b><small>{user.role}</small></div><button className="icon-btn" onClick={logout} title={t('signout')} aria-label={t('signout')}><LogOut size={17}/></button></div>
      </div>
    </aside>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <main className="main-area" id="main-content" tabIndex={-1}>
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" aria-label="Open navigation" onClick={()=>setMobileOpen(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <b>{title}</b></div></div>
        <div className="top-actions"><div className="env-pill"><span/> {t('demo')}</div><button type="button" className="language-btn" aria-label={i18n.language==='en'?'Switch language to Hindi':'Switch language to English'} onClick={()=>i18n.changeLanguage(i18n.language==='en'?'hi':'en')}><Globe2 size={16}/>{i18n.language==='en'?'हिन्दी':'English'}</button><button className="icon-btn notification" title="Notifications" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">{user.username.slice(0,1).toUpperCase()}</div></div>
      </header>
      <div className="page-content">
        {page==='dashboard' && <Dashboard t={t} total={total} received={received} duplicates={duplicates.length} completed={completed} trend={trend} categoryData={categoryData} complaints={complaints} setPage={setPage} openRegister={()=>setShowRegister(true)}/>}
        {page==='complaints' && <section>
          <div className="page-heading"><div><div className="eyebrow">CASE MANAGEMENT</div><h1>{t('complaints')}</h1><p>Register, search and review incoming public-service grievances.</p></div><div className="heading-actions"><button className="outline-btn" onClick={()=>downloadCsv(filtered)}><ArrowDownToLine size={16}/>{t('export')}</button><button className="primary-btn" onClick={()=>setShowRegister(true)}><Plus size={17}/>{t('register')}</button></div></div>
          <div className="table-card"><div className="table-toolbar"><div className="searchbox"><Search size={17}/><input aria-label={t('search')} value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('search')}/></div><span className="record-count">{filtered.length} records</span></div>
            <div className="table-scroll"><table><thead><tr><th>REFERENCE</th><th>GRIEVANCE</th><th>DEPARTMENT</th><th>LOCATION</th><th>LANGUAGE</th><th>STATUS</th></tr></thead><tbody>{filtered.map(c=><tr key={c.id}><td><b className="ref">GI-{String(c.id).padStart(4,'0')}</b></td><td><div className="complaint-title">{c.subject}</div><small className="muted">{c.category} · {new Date(c.created_at).toLocaleDateString()}</small></td><td>{c.department}</td><td>{c.district||'—'}</td><td><span className="language-tag">{c.language==='hi'?'हिन्दी':'English'}</span></td><td><span className="status-chip received">{c.status}</span></td></tr>)}</tbody></table></div>{filtered.length===0&&<Empty>{t('noData')}</Empty>}</div>
        </section>}
        {page==='analytics' && <section>
          <div className="page-heading"><div><div className="eyebrow">PATTERN DISCOVERY</div><h1>{t('analytics')}</h1><p>Explainable signals to help teams investigate recurring service issues.</p></div><div className="ai-badge"><Sparkles size={15}/> Transparent baseline model</div></div>
          <div className="notice-banner"><ShieldCheck size={19}/><div><b>{t('human')}</b><p>Similarity is a review signal, not proof of duplication or cause. No complaint is automatically rejected.</p></div></div>
          <div className="two-col"><div className="panel"><div className="panel-heading"><div><h3>Potential repeat complaints</h3><p>Token-cosine similarity · same category and department</p></div><span className="count-badge">{duplicates.length} candidates</span></div>
            {duplicates.length?duplicates.map((d,i)=><div className="match-row" key={i}><div className="match-score">{Math.round(d.similarity*100)}<small>%</small></div><div className="match-detail"><b>GI-{String(d.complaint_a).padStart(4,'0')} <span>↔</span> GI-{String(d.complaint_b).padStart(4,'0')}</b><p>{d.subject_a} · {d.subject_b}</p><small>Human verification required</small></div><span className="review-tag">Review</span></div>):<Empty>No repeat candidates above the current threshold</Empty>}
          </div><div className="panel"><div className="panel-heading"><div><h3>Operational root-cause groups</h3><p>Grouped by department and grievance category</p></div><BarChart3 size={18}/></div>
            {groups.sort((a,b)=>b.count-a.count).map((g,i)=><div className="group-row" key={i}><div className="group-meta"><b>{g.category}</b><span>{g.department}</span></div><div className="group-bar"><i style={{width:`${Math.max(8,g.count/Math.max(...groups.map(x=>x.count),1)*100)}%`}}/></div><strong>{g.count}</strong></div>)}{!groups.length&&<Empty/>}
          </div></div>
          <div className="panel recommendation-panel"><div className="panel-heading"><div><h3>Human-approved recommendations</h3><p>Analysts propose; reviewers decide.</p></div><span className="count-badge">{recommendations.filter(r=>r.status==='pending').length} pending</span></div>
            {(user.role==='admin'||user.role==='analyst')&&<form className="recommend-form" onSubmit={propose}><select name="complaint_id" required defaultValue=""><option value="" disabled>Select grievance</option>{complaints.map(c=><option value={c.id} key={c.id}>GI-{c.id} · {c.subject}</option>)}</select><input name="rationale" placeholder="Reasoning / evidence" required/><input name="proposed_action" placeholder="Proposed corrective action" required/><button className="primary-btn">Submit proposal</button></form>}
            {recommendations.map(r=><div className="recommend-row" key={r.id}><div className="recommend-symbol"><Lightbulb size={18}/></div><div className="recommend-copy"><b>GI-{r.complaint_id} · {r.proposed_action}</b><p>{r.rationale}</p></div><span className={`status-chip ${r.status}`}>{r.status}</span>{r.status==='pending'&&(user.role==='admin'||user.role==='reviewer')&&<div className="review-actions"><button className="approve-btn" onClick={()=>review(r.id,'approved')}><CheckCircle2 size={15}/>{t('approve')}</button><button className="reject-btn" onClick={()=>review(r.id,'rejected')}>{t('reject')}</button></div>}</div>)}
            {!recommendations.length&&<Empty>No recommendations submitted yet</Empty>}
          </div>
        </section>}
        {page==='interventions' && <section>
          <div className="page-heading"><div><div className="eyebrow">ACTION & OUTCOMES</div><h1>{t('interventions')}</h1><p>Track corrective actions and record observed outcomes.</p></div></div>
          <div className="two-col intervention-layout"><div className="panel"><div className="panel-heading"><div><h3>{t('create')}</h3><p>Record an approved operational action.</p></div><Plus size={18}/></div>
            <form className="form-stack" onSubmit={createIntervention}><label>Linked grievance<select name="complaint_id" required>{complaints.map(c=><option key={c.id} value={c.id}>GI-{c.id} · {c.subject}</option>)}</select></label><label>{t('action')}<textarea name="action" rows={4} required placeholder="Describe the corrective action. Avoid personal data."/></label><button className="primary-btn">Save intervention</button></form>
          </div><div className="panel"><div className="panel-heading"><div><h3>Intervention progress</h3><p>{completed} of {interventions.length} completed</p></div><div className="progress-ring">{interventions.length?Math.round(completed/interventions.length*100):0}%</div></div><div className="progress-track"><i style={{width:`${interventions.length?completed/interventions.length*100:0}%`}}/></div><div className="progress-caption"><span>Completion rate</span><b>{interventions.length?Math.round(completed/interventions.length*100):0}%</b></div></div></div>
          <div className="panel"><div className="panel-heading"><div><h3>Intervention register</h3><p>Follow-up history</p></div></div>{interventions.map(x=><div className="intervention-row" key={x.id}><div className={`intervention-state ${x.completed?'done':''}`}>{x.completed?<CheckCircle2 size={18}/>:<Activity size={18}/>}</div><div className="intervention-copy"><b>GI-{x.complaint_id} · {x.action}</b><p>{x.outcome||'Outcome not yet recorded'}</p></div>{x.completed?<span className="status-chip approved">Completed</span>:<button className="outline-btn small" disabled={user.role==='analyst'} onClick={()=>completeIntervention(x.id)}>Record outcome</button>}</div>)}{!interventions.length&&<Empty/>}</div>
        </section>}
        {page==='reports' && <section>
          <div className="page-heading"><div><div className="eyebrow">PERFORMANCE & INSIGHTS</div><h1>{t('reports')}</h1><p>Operational summaries for review. These metrics do not establish causal impact.</p></div><button className="primary-btn" onClick={()=>downloadCsv(complaints)}><ArrowDownToLine size={16}/>{t('export')}</button></div>
          <div className="stats-grid"><StatCard label="Total grievances" value={total} delta="All recorded cases" icon={ClipboardList} tone="teal"/><StatCard label="Awaiting action" value={received} delta="Current status: received" icon={Activity} tone="amber"/><StatCard label="Interventions" value={interventions.length} delta="Recorded actions" icon={Zap} tone="blue"/><StatCard label="Completed" value={completed} delta="Verified completion entries" icon={CheckCircle2} tone="green"/></div>
          <div className="panel chart-panel"><div className="panel-heading"><div><h3>Grievance volume by category</h3><p>Distribution across currently recorded cases</p></div></div><div className="chart-area tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={categoryData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f3"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis allowDecimals={false} axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="value" fill="#3d8c82" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></div>
          <div className="report-note"><AlertCircle size={18}/><span>Descriptive monitoring only. Do not interpret before/after counts as proof that an intervention caused an outcome.</span></div>
        </section>}
        {page==='settings' && <section>
          <div className="page-heading"><div><div className="eyebrow">ACCOUNT PROTECTION</div><h1>{t('settings')}</h1><p>Review your identity and strengthen sign-in protection.</p></div></div>
          <div className="settings-grid"><div className="panel account-panel"><div className="settings-icon"><Users size={20}/></div><h3>Account profile</h3><div className="account-detail"><span>Username</span><b>{user.username}</b></div><div className="account-detail"><span>Assigned role</span><b className="role-pill">{user.role}</b></div><div className="account-detail"><span>MFA status</span><b className={user.mfa_enabled?'good-text':'warning-text'}>{user.mfa_enabled?'Enabled':'Not enabled'}</b></div></div>
            <div className="panel mfa-panel"><div className="settings-icon green"><ShieldCheck size={20}/></div><h3>Multi-factor authentication</h3><p className="muted">Add a time-based one-time password from an authenticator app.</p>{user.mfa_enabled?<div className="success-note"><CheckCircle2 size={17}/> MFA is active on this account.</div>:<><button className="primary-btn" onClick={enrollMfa}>{t('enableMfa')}</button>{mfaSetup&&<div className="mfa-setup"><p>Scan this provisioning URI in your authenticator app:</p><code>{mfaSetup.otpauth_uri}</code><p className="warning-text">Keep this setup secret private. This prototype does not provide recovery codes.</p><input value={mfaCode} onChange={e=>setMfaCode(e.target.value)} placeholder="6-digit code" maxLength={6}/><button className="primary-btn" onClick={confirmMfa}>{t('verify')}</button></div>}</>}</div></div>
          <div className="notice-banner"><LockKeyhole size={18}/><div><b>Prototype security note</b><p>JWT logout is client-side token disposal only. Production requires token revocation, rate limiting, secure secret storage, MFA recovery, immutable audit retention and independent security review.</p></div></div>
        </section>}
      </div>
    </main>
    {showRegister&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowRegister(false)}}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="register-dialog-title"><div className="modal-head"><div><div className="eyebrow">NEW CASE</div><h2 id="register-dialog-title">{t('register')}</h2></div><button type="button" className="icon-btn" aria-label="Close registration dialog" onClick={()=>setShowRegister(false)}><X size={20}/></button></div>
      <form className="form-stack" onSubmit={createComplaint}><div className="form-grid"><label>{t('subject')}<input name="subject" required minLength={3} maxLength={240}/></label><label>{t('language')}<select name="language"><option value="auto">Auto detect</option><option value="hi">हिन्दी</option><option value="en">English</option></select></label></div><label>{t('description')}<textarea name="description" rows={4} required minLength={5} maxLength={10000}/></label><div className="form-grid"><label>{t('category')}<select name="category"><option>Water</option><option>Electricity</option><option>Sanitation</option><option>Drainage</option><option>Roads</option><option>Public Safety</option><option>Other</option></select></label><label>{t('department')}<select name="department"><option>Public Works</option><option>Municipal Services</option><option>Electrical</option><option>Water Supply</option><option>Health</option><option>Other</option></select></label><label>{t('district')}<select name="district"><option>Indore</option><option>Bhopal</option><option>Ujjain</option><option>Jabalpur</option><option>Gwalior</option><option>Other</option></select></label><label>Latitude (optional)<input name="latitude" type="number" step="any" placeholder="22.7196"/></label><label>Longitude (optional)<input name="longitude" type="number" step="any" placeholder="75.8577"/></label></div><div className="modal-footer"><span className="muted tiny">Do not enter unnecessary personal identifiers.</span><button type="button" className="outline-btn" onClick={()=>setShowRegister(false)}>Cancel</button><button className="primary-btn" disabled={busy}>{busy?'Saving…':t('submit')}</button></div></form>
    </div></div>}
    {toast&&<div className="toast" role="status" aria-live="polite"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

function Dashboard({t,total,received,duplicates,completed,trend,categoryData,complaints,setPage,openRegister}:any) {
  const mapPoints=complaints.filter((c:Complaint)=>c.latitude!==null&&c.longitude!==null)
  return <section>
    <div className="welcome-row"><div><div className="eyebrow"><span className="pulse-dot"/> MONDAY · SERVICE INTELLIGENCE</div><h1>{t('welcome')}, team <span className="wave">✦</span></h1><p>{t('subtitle')}</p></div><button className="primary-btn" onClick={openRegister}><Plus size={17}/>{t('register')}</button></div>
    <div className="demo-strip"><div><span className="demo-dot"/> {t('synthetic')}</div><span>All names, locations and complaint details shown here are illustrative.</span></div>
    <div className="stats-grid"><StatCard label={t('total')} value={total} delta="Recorded in this workspace" icon={ClipboardList} tone="teal"/><StatCard label={t('open')} value={received} delta="Status: received" icon={Activity} tone="amber"/><StatCard label={t('reviewed')} value={duplicates} delta="Similarity candidates" icon={Sparkles} tone="blue"/><StatCard label={t('completed')} value={completed} delta="Tracked interventions" icon={CheckCircle2} tone="green"/></div>
    <div className="dashboard-grid">
      <div className="panel trend-panel"><div className="panel-heading"><div><h3>{t('activity')}</h3><p>Illustrative trend view · not a historical time series</p></div><span className="period-pill">6 MONTH VIEW</span></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend}><defs><linearGradient id="fillGrievances" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3d8c82" stopOpacity={0.2}/><stop offset="95%" stopColor="#3d8c82" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f3"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:'#8a96a3',fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8a96a3',fontSize:12}}/><Tooltip/><Area type="monotone" dataKey="grievances" stroke="#3d8c82" strokeWidth={2.5} fill="url(#fillGrievances)"/></AreaChart></ResponsiveContainer></div></div>
      <div className="panel category-panel"><div className="panel-heading"><div><h3>{t('byCategory')}</h3><p>Current case mix</p></div></div>{categoryData.length?<div className="donut-wrap"><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={76} paddingAngle={3}>{categoryData.map((_:any,i:number)=><Cell key={i} fill={colors[i%colors.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="donut-center"><b>{total}</b><small>CASES</small></div></div><div className="legend">{categoryData.map((d:any,i:number)=><div key={d.name}><i style={{background:colors[i%colors.length]}}/><span>{d.name}</span><b>{d.value}</b></div>)}</div></div>:<Empty/>}</div>
    </div>
    <div className="dashboard-grid lower-grid">
      <div className="panel map-panel"><div className="panel-heading"><div><h3>{t('map')}</h3><p>Reported coordinates · Madhya Pradesh sample</p></div><MapPinned size={18}/></div>
        <div className="map-frame">{mapPoints.length?<MapContainer center={[23.1,76.2]} zoom={6} scrollWheelZoom={false} style={{height:'100%',width:'100%'}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{mapPoints.map((c:Complaint)=><CircleMarker key={c.id} center={[c.latitude!,c.longitude!]} radius={8} pathOptions={{color:'#fff',weight:2,fillColor:'#3d8c82',fillOpacity:.9}}><Popup><b>{c.subject}</b><br/>{c.district} · {c.category}<br/><small>Synthetic demonstration record</small></Popup></CircleMarker>)}</MapContainer>:<Empty>No geocoded records yet</Empty>}</div>
        <div className="map-legend"><span><i className="map-dot"/> Grievance location</span><button onClick={()=>setPage('complaints')}>View all cases <ArrowUpRight size={14}/></button></div>
      </div>
      <div className="panel recent-panel"><div className="panel-heading"><div><h3>{t('recent')}</h3><p>Latest registered cases</p></div><button className="text-btn" onClick={()=>setPage('complaints')}>View all <ArrowUpRight size={14}/></button></div>
        {complaints.slice(0,5).map((c:Complaint)=><div className="recent-item" key={c.id}><div className={`recent-icon tone-${c.category.toLowerCase().replaceAll(' ','-')}`}><ClipboardList size={17}/></div><div className="recent-copy"><b>{c.subject}</b><small>{c.department} · {c.district||'Location not specified'}</small></div><span className="language-tag">{c.language==='hi'?'हि':'EN'}</span></div>)}{!complaints.length&&<Empty/>}
      </div>
    </div>
    <div className="dashboard-footnote"><ShieldCheck size={16}/><span>AI-generated signals support investigation. All grievance decisions and corrective actions remain with authorized human officers.</span></div>
  </section>
}
