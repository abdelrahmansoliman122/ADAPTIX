import { useEffect, useMemo, useState } from 'react'
import { HashRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import {
  Activity, BarChart3, Bell, Building2, ChevronDown, CircleHelp, ClipboardCheck,
  Database, Download, FileText, Gauge, GitBranch, Layers3, LayoutDashboard, LogOut,
  Package, Search, Settings as SettingsIcon, ShoppingCart, Truck, Users, Workflow,
  Warehouse, Zap, ArrowRight, BrainCircuit, Check, Sun, Moon, Store, Sparkles,
  RefreshCw, SlidersHorizontal, UploadCloud, X
} from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { demandData, inventorySeed, suppliers, trendData } from './data'
import './App.css'

type Approval = { id: number; title: string; agent: string; impact: string; risk: 'Low' | 'Medium' | 'High'; confidence: number; status: 'Pending' | 'Approved' | 'Rejected' | 'Deferred'; reason: string }

const nav = [
  ['Platform Control', 'platform', Layers3],
  ['Overview', 'overview', LayoutDashboard],
  ['Command Center', 'command', Gauge],
  ['AI Agents', 'agents', BrainCircuit],
  ['Demand Forecasting', 'demand', Activity],
  ['Inventory', 'inventory', Package],
  ['Suppliers', 'suppliers', Building2],
  ['Procurement', 'procurement', ShoppingCart],
  ['Logistics', 'logistics', Truck],
  ['Optimization', 'optimization', GitBranch],
  ['What-if Simulation', 'simulation', Zap],
  ['Approvals', 'approvals', ClipboardCheck],
  ['Analytics & Reports', 'analytics', BarChart3],
  ['Data Management', 'data', Database],
  ['Integrations', 'integrations', Layers3],
  ['Notifications', 'notifications', Bell],
  ['Audit Trail', 'audit', FileText],
  ['Company Profile', 'company', Building2],
  ['Team & Permissions', 'team', Users],
  ['Settings', 'settings', SettingsIcon],
  ['Help & Support', 'help', CircleHelp],
] as const

const loginStories = [
  {
    label: '01 · SEE THE SIGNAL',
    title: 'Ramadan is ten days away.',
    body: 'Demand for milk and dates is climbing across eight Cairo stores. ADAPTIX spots the change before shelves run low.',
    metric: '+20%',
    metricLabel: 'forecast demand',
    tag: 'DEMAND AGENT',
  },
  {
    label: '02 · FIND THE BALANCE',
    title: 'Move what you already have.',
    body: 'One store is running short while another has excess. The Inventory Agent finds a transfer before recommending a new purchase.',
    metric: '840',
    metricLabel: 'units to rebalance',
    tag: 'INVENTORY AGENT',
  },
  {
    label: '03 · MAKE ONE DECISION',
    title: 'Four agents. One clear plan.',
    body: 'Suppliers, routes, cost and service level are weighed together. A manager reviews the high-impact action before ERP write-back.',
    metric: '98.1%',
    metricLabel: 'expected service',
    tag: 'SHARED COORDINATOR',
  },
]

function readJson<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || '') as T } catch { return fallback }
}

function App() {
  const [loggedIn, setLoggedIn] = useState(() => localStorage.getItem('adaptix_session') === 'active')
  const [onboarded, setOnboarded] = useState(() => localStorage.getItem('adaptix_onboarded') === 'yes')
  const [role, setRole] = useState<'super_admin' | 'company_admin'>(() =>
    localStorage.getItem('adaptix_role') === 'super_admin' ? 'super_admin' : 'company_admin'
  )
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    localStorage.getItem('adaptix_theme') === 'dark' ? 'dark' : 'light'
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('adaptix_theme', theme)
  }, [theme])

  useEffect(() => {
    const guard = (event: StorageEvent) => {
      if (event.key === 'adaptix_session') setLoggedIn(event.newValue === 'active')
    }
    window.addEventListener('storage', guard)
    return () => window.addEventListener('storage', guard)
  }, [])

  if (!loggedIn) return <Login theme={theme} onThemeToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} onLogin={(selectedRole) => {
    localStorage.setItem('adaptix_session', 'active')
    localStorage.setItem('adaptix_role', selectedRole)
    setRole(selectedRole)
    setLoggedIn(true)
  }} />
  if (role === 'company_admin' && !onboarded) return <Onboarding onFinish={() => { localStorage.setItem('adaptix_onboarded', 'yes'); setOnboarded(true) }} />

  return (
    <HashRouter>
      <Shell role={role} theme={theme} onThemeToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} onLogout={() => { localStorage.removeItem('adaptix_session'); localStorage.removeItem('adaptix_role'); setLoggedIn(false) }} />
    </HashRouter>
  )
}

function Login({ theme, onThemeToggle, onLogin }: { theme: 'dark' | 'light'; onThemeToggle: () => void; onLogin: (role: 'super_admin' | 'company_admin') => void }) {
  const [email, setEmail] = useState('manager@cairofoods.demo')
  const [password, setPassword] = useState('demo123')
  const [error, setError] = useState('')
  const [forgot, setForgot] = useState(false)
  const [accountMode, setAccountMode] = useState<'company_admin' | 'super_admin'>('company_admin')
  const [storyIndex, setStoryIndex] = useState(0)
  const story = loginStories[storyIndex]
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setStoryIndex(index => (index + 1) % loginStories.length), 7000)
    return () => window.clearInterval(timer)
  }, [])
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || password.length < 6) { setError('Enter a valid email and password with at least 6 characters.'); return }
    setError('')
    onLogin(accountMode)
  }
  const selectAccount = (mode: 'company_admin' | 'super_admin') => {
    setAccountMode(mode)
    setEmail(mode === 'super_admin' ? 'admin@adaptix.demo' : 'manager@cairofoods.demo')
    setPassword('demo123')
  }
  return (
    <main className="login-page">
      <header className="login-header">
        <div className="login-brand">
          <div className="brand-mark"><BrainCircuit size={26}/></div>
          <div><strong>ADAPTIX</strong><span>The AI Brain for Supply Chains</span></div>
        </div>
        <button className="login-theme-toggle" onClick={onThemeToggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </header>
      <section className="login-card">
        {forgot ? (
          <>
            <button className="text-button back" onClick={() => setForgot(false)}>← Back to sign in</button>
            <h1>Reset your password</h1><p>We will send a secure reset link to your work email.</p>
            <label>Work email<input type="email" defaultValue={email}/></label>
            <button className="primary full" onClick={() => setForgot(false)}>Send reset link</button>
          </>
        ) : (
          <>
            <div className="login-kicker">Welcome back</div>
            <h1>Sign in to ADAPTIX</h1>
            <p className="muted">Manage decisions across your supply chain.</p>
            <form onSubmit={submit}>
              <div className="account-switch">
                <button type="button" className={accountMode === 'company_admin' ? 'active' : ''} onClick={() => selectAccount('company_admin')}>Manager</button>
                <button type="button" className={accountMode === 'super_admin' ? 'active' : ''} onClick={() => selectAccount('super_admin')}>Admin</button>
              </div>
              <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)}/></label>
              <label>Password<div className="password-row"><input type="password" value={password} onChange={e => setPassword(e.target.value)} /><button type="button" onClick={() => setForgot(true)}>Forgot?</button></div></label>
              {error && <div className="form-error">{error}</div>}
              <button className="primary full" type="submit">Sign in <ArrowRight size={16}/></button>
            </form>
            <div className="demo-account"><strong>Demo accounts</strong><span>Manager: manager@cairofoods.demo · demo123</span><span>Admin: admin@adaptix.demo · demo123</span></div>
          </>
        )}
      </section>
      <div className="login-side">
        <div className="story-copy" key={storyIndex}>
          <div className="story-eyebrow"><Sparkles size={13}/>{story.label}</div>
          <h2>{story.title}</h2>
          <p>{story.body}</p>
        </div>
        <div className="story-visual" aria-label="Illustration of the ADAPTIX supply-chain network in Cairo">
          <div className="visual-top"><span><i/> RAMADAN DEMO</span><span>CAIRO · EGP</span></div>
          <div className="network-art">
            <svg className="network-lines" viewBox="0 0 520 230" role="presentation" aria-hidden="true">
              <path className="route route-one" d="M253 108 C184 86 130 63 77 48"/>
              <path className="route route-two" d="M263 111 C345 72 390 67 448 54"/>
              <path className="route route-three" d="M254 121 C194 165 130 176 78 187"/>
              <path className="route route-four" d="M271 120 C339 158 389 177 446 184"/>
            </svg>
            <div className="network-hub"><BrainCircuit size={25}/><span>ADAPTIX</span><small>DECISION LAYER</small></div>
            <div className="network-node node-demand"><span className="node-icon"><Activity size={15}/></span><b>Demand</b><small>+20% signal</small></div>
            <div className="network-node node-inventory"><span className="node-icon"><Package size={15}/></span><b>Inventory</b><small>840 to move</small></div>
            <div className="network-node node-supplier"><span className="node-icon"><Store size={15}/></span><b>Suppliers</b><small>4 offers scored</small></div>
            <div className="network-node node-logistics"><span className="node-icon"><Truck size={15}/></span><b>Logistics</b><small>24 routes checked</small></div>
          </div>
          <div className="visual-insight"><div className="insight-glyph"><Sparkles size={15}/></div><div><strong>{story.tag}</strong><span>{story.metric} <i>{story.metricLabel}</i></span></div><span className="insight-live">LIVE</span></div>
        </div>
        <div className="story-controls" aria-label="Project story slides">
          {loginStories.map((item, index) => <button key={item.label} className={index === storyIndex ? 'active' : ''} aria-label={`Show story ${index + 1}`} aria-pressed={index === storyIndex} onClick={() => setStoryIndex(index)}><span/></button>)}
          <span>Signals → stock → decisions</span>
        </div>
      </div>
    </main>
  )
}

function Onboarding({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(1)
  const [company, setCompany] = useState({ name: 'Cairo Foods Retail', industry: 'Grocery Retail', country: 'Egypt', currency: 'EGP', stores: 20, warehouses: 4, suppliers: 18 })
  const steps = ['Company', 'Operating model', 'Logistics', 'Preferences', 'Data connection', 'Review']
  return (
    <main className="onboarding">
      <aside>
        <div className="brand"><div className="brand-mark"><BrainCircuit size={22}/></div><strong>ADAPTIX</strong></div>
        <div className="step-list">{steps.map((name, i) => <div key={name} className={step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''}><b>{step > i + 1 ? <Check size={14}/> : i + 1}</b><span>{name}</span></div>)}</div>
      </aside>
      <section>
        <div className="onboarding-head"><span>Step {step} of 6</span><button className="text-button" onClick={onFinish}>Save & exit</button></div>
        {step === 1 && <><h1>Tell us about your company</h1><p>These details personalize forecasts and operational limits.</p><div className="form-grid">
          <label>Company name<input value={company.name} onChange={e => setCompany({...company, name: e.target.value})}/></label>
          <label>Industry<select value={company.industry} onChange={e => setCompany({...company, industry: e.target.value})}><option>Grocery Retail</option><option>Manufacturing</option><option>Distribution</option></select></label>
          <label>Country<input value={company.country} onChange={e => setCompany({...company, country: e.target.value})}/></label>
          <label>Currency<select value={company.currency} onChange={e => setCompany({...company, currency: e.target.value})}><option>EGP</option><option>USD</option><option>EUR</option></select></label>
          <label>Number of stores<input type="number" value={company.stores} onChange={e => setCompany({...company, stores: +e.target.value})}/></label>
          <label>Number of warehouses<input type="number" value={company.warehouses} onChange={e => setCompany({...company, warehouses: +e.target.value})}/></label>
        </div></>}
        {step === 2 && <><h1>Choose your operating model</h1><p>Select the model that best describes how Cairo Foods operates.</p><div className="choice-grid">{['Retail','Manufacturing','Distribution','Mixed operations'].map(x => <button key={x} className={x === 'Retail' ? 'choice selected' : 'choice'} onClick={() => setStep(3)}><Warehouse/><strong>{x}</strong><span>{x === 'Retail' ? 'Stores, inventory and replenishment' : `Configure ${x.toLowerCase()} workflows`}</span></button>)}</div></>}
        {step === 3 && <><h1>How do you move goods?</h1><p>Select your logistics operating model.</p><div className="choice-grid">{['Third-party logistics (3PL)','Own fleet','Hybrid'].map(x => <button key={x} className={x === 'Third-party logistics (3PL)' ? 'choice selected' : 'choice'} onClick={() => setStep(4)}><Truck/><strong>{x}</strong></button>)}</div></>}
        {step === 4 && <><h1>Set business preferences</h1><p>These become policy inputs for recommendations.</p><div className="form-grid"><label>Target service level<select defaultValue="97%"><option>95%</option><option>97%</option><option>99%</option></select></label><label>Maximum inventory budget<input defaultValue="EGP 2,500,000"/></label><label>Replenishment frequency<select><option>Daily</option><option>Weekly</option><option>Biweekly</option></select></label><label>Risk tolerance<select><option>Balanced</option><option>Conservative</option><option>Growth</option></select></label></div></>}
        {step === 5 && <><h1>Connect operational data</h1><p>Use the complete Cairo Foods demonstration dataset.</p><div className="choice-grid"><button className="choice" onClick={() => setStep(6)}><UploadCloud/><strong>Upload CSV / Excel</strong><span>Files are validated before import</span></button><button className="choice selected" onClick={() => setStep(6)}><Database/><strong>Use demo dataset</strong><span>20 stores · 4 warehouses · 18 suppliers</span></button><button className="choice" onClick={() => setStep(6)}><Workflow/><strong>Connect API</strong><span>Configure adapter later</span></button></div></>}
        {step === 6 && <><h1>Review setup</h1><p>Your ADAPTIX workspace will be ready immediately.</p><div className="review-grid"><div><span>Company</span><strong>{company.name}</strong></div><div><span>Network</span><strong>{company.stores} stores · {company.warehouses} warehouses</strong></div><div><span>Currency</span><strong>{company.currency}</strong></div><div><span>Data source</span><strong>Illustrative Cairo demo dataset</strong></div></div></>}
        <div className="onboarding-actions">{step > 1 && <button className="secondary" onClick={() => setStep(step - 1)}>Back</button>}<button className="primary" onClick={() => step === 6 ? onFinish() : setStep(step + 1)}>{step === 6 ? 'Launch ADAPTIX' : 'Continue'}<ArrowRight size={16}/></button></div>
      </section>
    </main>
  )
}

function Shell({ role, theme, onThemeToggle, onLogout }: { role: 'super_admin' | 'company_admin'; theme: 'dark' | 'light'; onThemeToggle: () => void; onLogout: () => void }) {
  const [collapsed, setCollapsed] = useState(false)
  const [demo, setDemo] = useState(true)
  const visibleNav = role === 'super_admin' ? nav : nav.filter(([, path]) => path !== 'platform')
  return (
    <div className={`${collapsed ? 'app-shell collapsed' : 'app-shell'} theme-${theme}`}>
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><BrainCircuit size={21}/></div>{!collapsed && <div><strong>ADAPTIX</strong><span>Supply Intelligence</span></div>}</div>
        <nav>{visibleNav.map(([label, path, Icon]) => <NavLink key={path} to={`/${path}`} title={collapsed ? label : undefined}><Icon size={18}/>{!collapsed && <span>{label}</span>}{path === 'approvals' && !collapsed && <b className="nav-count">3</b>}</NavLink>)}</nav>
        <button className="collapse" onClick={() => setCollapsed(!collapsed)}><ChevronDown size={16}/></button>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="company-switch"><div className="company-avatar">{role === 'super_admin' ? 'AX' : 'CF'}</div><div><strong>{role === 'super_admin' ? 'ADAPTIX Platform' : 'Cairo Foods Retail'}</strong><span>{role === 'super_admin' ? 'Super Admin workspace' : 'EGP · Egypt'}</span></div><ChevronDown size={15}/></div>
          <div className="top-actions">
            {demo && <button className="demo-toggle" onClick={() => setDemo(false)}><span/> Demo mode <X size={13}/></button>}
            <button className="theme-toggle" onClick={onThemeToggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <button className="icon-button" title="Search"><Search size={18}/></button>
            <button className="icon-button notification" title="Notifications"><Bell size={18}/><i/></button>
            <button className="profile" onClick={onLogout}><div className="profile-avatar">{role === 'super_admin' ? 'AA' : 'AM'}</div><div><strong>{role === 'super_admin' ? 'ADAPTIX Admin' : 'Ahmed Mostafa'}</strong><span>{role === 'super_admin' ? 'Project Super Admin' : 'Company Admin'}</span></div><LogOut size={15}/></button>
          </div>
        </header>
        <div className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace/>}/>
            {visibleNav.map(([label, path]) => <Route key={path} path={`/${path}`} element={<Page name={label} route={path}/>}/>)}
            <Route path="*" element={<Navigate to="/overview" replace/>}/>
          </Routes>
        </div>
      </main>
    </div>
  )
}

function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</div>
}

function Page({ name, route }: { name: string; route: string }) {
  if (route === 'platform') return <Platform/>
  if (route === 'overview') return <Overview/>
  if (route === 'command') return <CommandCenter/>
  if (route === 'agents') return <Agents/>
  if (route === 'demand') return <Demand/>
  if (route === 'inventory') return <Inventory/>
  if (route === 'suppliers') return <Suppliers/>
  if (route === 'procurement') return <Procurement/>
  if (route === 'logistics') return <Logistics/>
  if (route === 'optimization') return <Optimization/>
  if (route === 'simulation') return <Simulation/>
  if (route === 'approvals') return <Approvals/>
  if (route === 'analytics') return <Analytics/>
  if (route === 'data') return <DataManagement/>
  if (route === 'integrations') return <Integrations/>
  if (route === 'notifications') return <Notifications/>
  if (route === 'audit') return <Audit/>
  if (route === 'company') return <Company/>
  if (route === 'team') return <Team/>
  if (route === 'settings') return <Settings/>
  if (route === 'help') return <Help/>
  return <Generic name={name}/>
}

function FilterBar() {
  return <div className="filter-bar"><button>Last 30 days <ChevronDown size={14}/></button><button>All stores <ChevronDown size={14}/></button><button>All categories <ChevronDown size={14}/></button><button><Download size={14}/> Export</button></div>
}

function Overview() {
  const kpis = [
    ['Total Inventory Value','EGP 14.82M','+3.2%','blue'],['Inventory Turnover','8.4x','+0.6','green'],
    ['Fill Rate','96.8%','+1.4%','green'],['Stockout Rate','2.1%','-0.8%','green'],['Excess Inventory','EGP 1.24M','-4.1%','amber'],
    ['Forecast Accuracy','94.2%','+2.3%','purple'],['Open Purchase Orders','18','EGP 3.6M','blue'],['Supplier Reliability','91.4%','+1.1%','green'],
    ['Logistics Cost','EGP 428K','-5.2%','green'],['Pending Approvals','3','Requires review','amber']
  ] as const
  return <>
    <PageHeader title="Executive Overview" description="Operational performance across the Cairo Foods network" actions={<FilterBar/>}/>
    <div className="kpi-grid">{kpis.map(([label,value,delta,color]) => <div className="kpi" key={label}><div><span>{label}</span><i className={`dot ${color}`}/></div><strong>{value}</strong><small className={delta.startsWith('-') || delta.includes('+') ? 'positive' : ''}>{delta}</small></div>)}</div>
    <div className="grid-2">
      <Card title="Demand & inventory trend" subtitle="Daily demand index vs inventory value"><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData}><defs><linearGradient id="demand" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#37b8ee" stopOpacity={0.35}/><stop offset="95%" stopColor="#37b8ee" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#20283a"/><XAxis dataKey="name" stroke="#7f8aa3"/><YAxis stroke="#7f8aa3"/><Tooltip/><Area type="monotone" dataKey="demand" stroke="#37b8ee" fill="url(#demand)"/><Line type="monotone" dataKey="inventory" stroke="#9b8cff"/></AreaChart></ResponsiveContainer></div></Card>
      <Card title="Product availability" subtitle="Top categories by healthy stock"><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{name:'Dairy',value:88},{name:'Ramadan',value:74},{name:'Pantry',value:96},{name:'Cooking',value:91},{name:'Snacks',value:84}]}><CartesianGrid strokeDasharray="3 3" stroke="#20283a"/><XAxis dataKey="name" stroke="#7f8aa3"/><YAxis stroke="#7f8aa3"/><Tooltip/><Bar dataKey="value" fill="#37b8ee" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>
    </div>
    <div className="grid-3">
      <Card title="AI agent activity" subtitle="Last 24 hours"><AgentMini name="Demand" color="cyan" status="Analysis complete" metric="94.2% accuracy"/><AgentMini name="Inventory" color="blue" status="12 recommendations" metric="2 critical"/><AgentMini name="Supplier" color="purple" status="18 offers compared" metric="91.4% reliability"/><AgentMini name="Logistics" color="green" status="24 routes assessed" metric="428K EGP cost"/></Card>
      <Card title="Critical alerts" subtitle="Requires attention"><AlertMini severity="critical" title="Milk stockout risk" text="Nasr City · 3 days remaining"/><AlertMini severity="warning" title="Ramadan demand spike" text="8 stores · begins in 10 days"/><AlertMini severity="info" title="Supplier delay" text="Delta Harvest · 2-day delay"/></Card>
      <Card title="Pending approvals" subtitle="Bounded autonomy queue"><ApprovalMini title="Coordinated replenishment" impact="EGP 486,400" risk="High"/><ApprovalMini title="Route optimization" impact="EGP 31,200" risk="Medium"/><ApprovalMini title="Transfer excess dates" impact="EGP 68,000" risk="Low"/></Card>
    </div>
  </>
}

function Card({ title, subtitle, children, action }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="card"><div className="card-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>
}

function AgentMini({ name, color, status, metric }: { name:string;color:string;status:string;metric:string }) {
  return <div className="agent-mini"><div className={`agent-icon ${color}`}><BrainCircuit size={16}/></div><div><strong>{name} Agent</strong><span>{status}</span></div><b>{metric}</b></div>
}
function AlertMini({ severity, title, text }: { severity:string;title:string;text:string }) {
  return <div className="alert-mini"><i className={severity}/><div><strong>{title}</strong><span>{text}</span></div><ArrowRight size={15}/></div>
}
function ApprovalMini({ title, impact, risk }: { title:string;impact:string;risk:string }) {
  return <div className="approval-mini"><div><strong>{title}</strong><span>{impact}</span></div><span className={`badge ${risk.toLowerCase()}`}>{risk}</span></div>
}

function CommandCenter() {
  return <>
    <PageHeader title="Ramadan Command Center" description="Guided end-to-end operating scenario · Illustrative demo data" actions={<button className="primary"><Zap size={15}/> Run coordination</button>}/>
    <div className="scenario-banner"><div className="scenario-icon"><Zap size={22}/></div><div><span>LIVE DEMO SCENARIO</span><strong>Ramadan demand begins in 10 days</strong><p>Eight stores show elevated demand for milk and dates. Coordinated replenishment is recommended.</p></div><div className="scenario-progress"><b>Step 3 of 7</b><div><i style={{width:'43%'}}/></div></div></div>
    <div className="grid-3"><Card title="Demand signal" subtitle="Forecast confidence 96%"><div className="big-stat">+20%<span>Milk & dates</span></div><small>Across 8 Cairo stores</small></Card><Card title="Inventory risk" subtitle="Net stock position"><div className="big-stat amber">3 stores<span>At risk</span></div><small>1,840 units shortfall</small></Card><Card title="Coordinator" subtitle="4 agents connected"><div className="big-stat purple">2 plans<span>Feasible</span></div><small>1 high-impact approval</small></Card></div>
    <div className="grid-2"><Card title="Decision workflow" subtitle="Ramadan scenario"><div className="timeline"><TimelineDone n="1" title="Demand analyzed" text="Spike detected 10 days before Ramadan"/><TimelineDone n="2" title="Inventory assessed" text="Excess stock identified in Heliopolis"/><TimelineActive n="3" title="Coordinator evaluating" text="Balancing cost, service level and risk"/><Timeline n="4" title="Manager approval" text="Awaiting bounded-autonomy policy"/><Timeline n="5" title="ERP write-back" text="Purchase order and inventory update"/></div></Card><Card title="Coordinated action" subtitle="Recommended plan"><div className="recommendation"><div><span>Action</span><strong>Transfer 840 units · Buy 1,000 units</strong></div><div><span>Estimated cost</span><strong>EGP 486,400</strong></div><div><span>Expected service level</span><strong className="green-text">98.1%</strong></div><button className="primary full">Open in Optimization Center <ArrowRight size={16}/></button></div></Card></div>
  </>
}
function Timeline({n,title,text}: {n:string;title:string;text:string}) { return <div className="timeline-item"><b>{n}</b><div><strong>{title}</strong><span>{text}</span></div></div> }
function TimelineDone(props:any){ return <div className="timeline-item done"><b><Check size={14}/></b><div><strong>{props.title}</strong><span>{props.text}</span></div></div>}
function TimelineActive(props:any){ return <div className="timeline-item active"><b>{props.n}</b><div><strong>{props.title}</strong><span>{props.text}</span></div></div>}

function Agents() {
  const agentData = [
    ['Demand Forecasting','Analysis complete','94.2% accuracy','cyan','Analyze trends, seasonality and anomalies'],
    ['Inventory','12 recommendations','2 critical risks','blue','Track stock, reorder points and transfers'],
    ['Supplier','18 offers compared','91.4% reliability','purple','Rank cost, lead time and supply risk'],
    ['Logistics','24 routes assessed','428K EGP cost','green','Compare carriers and delivery capacity'],
  ] as const
  return <><PageHeader title="AI Agents" description="Specialized operating intelligence and execution status" actions={<button className="primary"><RefreshCw size={15}/> Run all agents</button>}/><div className="agent-grid">{agentData.map(([name,status,metric,color,desc]) => <Card key={name} title={name} subtitle={desc} action={<span className="status-live"><i/> Healthy</span>}><div className="agent-detail"><div className={`agent-orb ${color}`}><BrainCircuit size={28}/></div><div><span>Last execution</span><strong>Today, 09:42</strong></div><div><span>Status</span><strong>{status}</strong></div><div><span>Performance</span><strong>{metric}</strong></div></div><div className="card-actions"><button className="secondary">Configure</button><button className="primary">Run now</button></div></Card>)}</div></>
}

function Demand() {
  const [product, setProduct] = useState('Almarai Full Cream Milk')
  const [store, setStore] = useState('Nasr City Store')
  return <><PageHeader title="Demand Forecasting" description="Deterministic demo forecasting · Not a trained ML model" actions={<button className="primary"><RefreshCw size={15}/> Run forecast</button>}/><div className="toolbar"><label>Product<select value={product} onChange={e => setProduct(e.target.value)}><option>Almarai Full Cream Milk</option><option>Zamalek Dates 1kg</option><option>Crystal Cooking Oil</option></select></label><label>Store<select value={store} onChange={e => setStore(e.target.value)}><option>Nasr City Store</option><option>Zamalek Store</option><option>Maadi Store</option></select></label></div><div className="kpi-grid four"><div className="kpi"><span>Forecast accuracy</span><strong>94.2%</strong><small className="positive">+2.3%</small></div><div className="kpi"><span>Projected demand</span><strong>786 units</strong><small>Next 7 days</small></div><div className="kpi"><span>Demand change</span><strong>+20.4%</strong><small className="positive">Ramadan signal</small></div><div className="kpi"><span>Confidence</span><strong>96%</strong><small>High confidence</small></div></div><Card title={`${product} · ${store}`} subtitle="Historical demand and forecast with uncertainty"><div className="chart large"><ResponsiveContainer width="100%" height="100%"><AreaChart data={demandData}><CartesianGrid strokeDasharray="3 3" stroke="#20283a"/><XAxis dataKey="day" stroke="#7f8aa3"/><YAxis stroke="#7f8aa3"/><Tooltip/><Area type="monotone" dataKey="actual" stroke="#37b8ee" fill="#37b8ee22"/><Line type="monotone" dataKey="forecast" stroke="#9b8cff" strokeWidth={3}/></AreaChart></ResponsiveContainer></div></Card></>
}

function Inventory() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const rows = inventorySeed.filter(r => (filter === 'All' || r.status === filter) && (`${r.product}${r.location}`).toLowerCase().includes(search.toLowerCase()))
  return <><PageHeader title="Inventory Management" description="Available stock, risks and replenishment opportunities" actions={<button className="primary"><RefreshCw size={15}/> Run inventory agent</button>}/><div className="toolbar"><label className="search-label"><Search size={16}/><input placeholder="Search products or locations" value={search} onChange={e => setSearch(e.target.value)}/></label><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Healthy</option><option>Watch</option><option>Stockout risk</option></select></div><Card title="Inventory position" subtitle={`${rows.length} locations matching filters`} action={<button className="secondary"><Download size={14}/> Export</button>}><Table headers={['Product','Location','On hand','Reserved','In transit','Available','Reorder point','Days left','Status']} rows={rows.map(r => [r.product,r.location,r.onHand,r.reserved,r.inTransit,r.onHand-r.reserved, r.reorderPoint,r.daysRemaining,<span className={`badge ${r.status === 'Healthy' ? 'low' : r.status === 'Watch' ? 'medium' : 'high'}`}>{r.status}</span>])}/></Card></>
}

function Table({headers, rows}: {headers:string[]; rows:React.ReactNode[][]}) {
  return <div className="table-wrap"><table><thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i) => <tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table>{rows.length===0&&<div className="empty">No records match the current filters.</div>}</div>
}

function Suppliers() {
  const [sort, setSort] = useState('Reliability')
  const rows = useMemo(() => [...suppliers].sort((a,b) => sort === 'Price' ? a.price-b.price : sort === 'Lead time' ? a.leadTime-b.leadTime : b.reliability-a.reliability),[sort])
  return <><PageHeader title="Supplier Management" description="Transparent supplier scoring and offer comparison" actions={<button className="primary"><PlusIcon/> Compare offers</button>}/><div className="toolbar"><label>Sort by<select value={sort} onChange={e => setSort(e.target.value)}><option>Reliability</option><option>Price</option><option>Lead time</option></select></label></div><Card title="Supplier directory" subtitle="Scoring: 35% reliability · 25% price · 20% lead time · 20% quality/capacity"><Table headers={['Supplier','Category','Reliability','Lead time','Offer','Risk','Action']} rows={rows.map(s => [s.name,s.category,<strong>{s.reliability}%</strong>,`${s.leadTime} days`,s.offer,<span className={`badge ${s.risk.toLowerCase()}`}>{s.risk}</span>,<button className="table-action">View profile</button>])}/></Card></>
}
function PlusIcon(){ return <Users size={15}/> }

function Procurement() {
  const [orders, setOrders] = useState(() => readJson<any[]>('adaptix_orders', [
    {id:'PO-1048',supplier:'Cairo Dairy Foods',items:'Milk · 1,000 units',date:'May 28',total:'EGP 82,000',status:'Pending Approval'},
    {id:'PO-1047',supplier:'Nile Distribution',items:'Rice · 400 units',date:'May 26',total:'EGP 31,600',status:'Sent'},
    {id:'PO-1046',supplier:'Delta Harvest',items:'Cooking oil · 300 units',date:'May 24',total:'EGP 22,200',status:'Completed'},
  ]))
  const [draft, setDraft] = useState(false)
  const createDraft = () => { setOrders([{id:`PO-${1050+orders.length}`,supplier:'Cairo Dairy Foods',items:'Dates · 500 units',date:'May 29',total:'EGP 34,000',status:'Draft'},...orders]); setDraft(true); localStorage.setItem('adaptix_orders',JSON.stringify([{id:'PO-1051',supplier:'Cairo Dairy Foods',items:'Dates · 500 units',date:'May 29',total:'EGP 34,000',status:'Draft'},...orders])) }
  return <><PageHeader title="Procurement" description="Purchase requisitions, orders and supplier commitments" actions={<button className="primary" onClick={createDraft}><ShoppingCart size={15}/> Create purchase order</button>}/>{draft&&<div className="notice success"><Check size={16}/> Draft purchase order created and saved locally.</div>}<Card title="Purchase orders" subtitle={`${orders.length} orders`}><Table headers={['Order','Supplier','Items','Expected','Total','Status','']} rows={orders.map(o => [o.id,o.supplier,o.items,o.date,o.total,<span className={`badge ${o.status==='Completed'?'low':o.status==='Draft'?'medium':'high'}`}>{o.status}</span>,<button className="table-action">Open</button>])}/></Card></>
}

function Logistics() {
  return <><PageHeader title="Logistics" description="Carrier, shipment and route optimization" actions={<button className="primary"><Truck size={15}/> Plan shipment</button>}/><div className="grid-3"><Card title="In-transit shipments" subtitle="Last 24 hours"><div className="big-stat">24<span>Shipments</span></div></Card><Card title="On-time delivery" subtitle="Current period"><div className="big-stat green-text">93.8%</div></Card><Card title="Freight spend" subtitle="This month"><div className="big-stat">EGP 428K</div></Card></div><div className="grid-2"><Card title="Carrier comparison" subtitle="Cairo metropolitan routes"><Table headers={['Carrier','Cost','Lead time','On-time','Capacity']} rows={[['Swift Logistics','EGP 18,400','2.1 days','96%','High'],['Cairo Freight','EGP 15,800','2.8 days','91%','Medium'],['Blue Nile Transport','EGP 21,100','1.6 days','98%','Low']]}/></Card><Card title="Route recommendation" subtitle="Nasr City replenishment"><div className="route-map"><div className="route-line"><i/><span/><b/></div><div className="route-labels"><strong>Central Warehouse</strong><strong>Nasr City Store</strong></div><p>42 km · 58 minutes · 71% vehicle utilization</p></div></Card></div></>
}

function Optimization() {
  const [selected,setSelected] = useState(0)
  const plans = [
    {name:'Coordinate transfer + replenishment',cost:'EGP 486,400',service:'98.1%',risk:'Low',reason:'Moves 840 excess units, buys 1,000 units and avoids the milk stockout with the lowest constrained total cost.'},
    {name:'Direct replenishment only',cost:'EGP 548,200',service:'97.6%',risk:'Medium',reason:'Faster to execute but ignores available excess inventory and adds holding cost.'},
  ]
  return <><PageHeader title="Optimization Center" description="Joint trade-off analysis across all four specialized agents" actions={<button className="primary"><GitBranch size={15}/> Run coordinator</button>}/><Card title="Agent coordination" subtitle="Shared optimization graph"><div className="coordination-map"><div className="agent-node cyan">Demand</div><div className="agent-node blue">Inventory</div><div className="coordinator-node"><BrainCircuit size={24}/><strong>Coordinator</strong></div><div className="agent-node purple">Supplier</div><div className="agent-node green">Logistics</div></div></Card><div className="grid-2">{plans.map((p,i)=><Card key={p.name} title={`Candidate plan ${i+1}`} subtitle={i===selected?'Recommended feasible plan':'Alternative'} action={i===selected?<span className="badge low">Selected</span>:<button className="secondary" onClick={()=>setSelected(i)}>Select</button>}><div className="plan-cost"><span>Total estimated cost</span><strong>{p.cost}</strong></div><div className="plan-metrics"><div><span>Expected service level</span><strong>{p.service}</strong></div><div><span>Risk</span><strong>{p.risk}</strong></div></div><p className="explanation">{p.reason}</p></Card>)}</div></>
}

function Simulation() {
  const [demand,setDemand] = useState(20)
  const [lead,setLead] = useState(0)
  const [cost,setCost] = useState(0)
  const [ran,setRan] = useState(false)
  const totalCost = 486400 + demand*1850 + lead*3200 + cost*1800
  const fill = Math.max(82,98-demand*0.08-lead*0.25-cost*0.05)
  const data = [{name:'Baseline',cost:486,fill:98,stockout:2.1},{name:'Scenario',cost:Math.round(totalCost/1000),fill:+fill.toFixed(1),stockout:+(100-fill).toFixed(1)}]
  return <><PageHeader title="What-if Simulation" description="Rule-based digital-twin demo for supply-chain scenarios" actions={<button className="primary" onClick={()=>setRan(true)}><Zap size={15}/> Run simulation</button>}/><div className="simulation-layout"><Card title="Scenario controls" subtitle="Adjust assumptions"><label className="range-label"><span>Demand change <strong>{demand>0?'+':''}{demand}%</strong></span><input type="range" min="-15" max="30" value={demand} onChange={e=>setDemand(+e.target.value)}/></label><label className="range-label"><span>Lead-time increase <strong>{lead} days</strong></span><input type="range" min="0" max="10" value={lead} onChange={e=>setLead(+e.target.value)}/></label><label className="range-label"><span>Transport cost increase <strong>{cost}%</strong></span><input type="range" min="0" max="50" value={cost} onChange={e=>setCost(+e.target.value)}/></label><button className="secondary full" onClick={()=>{setDemand(20);setLead(0);setCost(0)}}>Reset scenario</button></Card><div className="simulation-results"><div className="kpi-grid four"><div className="kpi"><span>Total cost</span><strong>EGP {(totalCost/1000000).toFixed(2)}M</strong><small>{ran?'Scenario calculated':'Ready'}</small></div><div className="kpi"><span>Fill rate</span><strong>{fill.toFixed(1)}%</strong><small>{ran?'Updated':'Not run'}</small></div><div className="kpi"><span>Stockout risk</span><strong>{(100-fill).toFixed(1)}%</strong><small>Estimated</small></div><div className="kpi"><span>Inventory value</span><strong>EGP 14.82M</strong><small>Net position</small></div></div><Card title="Baseline vs scenario" subtitle="Calculated from the active demo dataset"><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#20283a"/><XAxis dataKey="name" stroke="#7f8aa3"/><YAxis stroke="#7f8aa3"/><Tooltip/><Legend/><Bar dataKey="cost" fill="#37b8ee" name="Cost (EGP K)" radius={[4,4,0,0]}/><Bar dataKey="fill" fill="#8b7cf6" name="Fill rate %" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card></div></div></>
}

function Approvals() {
  const seed: Approval[] = [
    {id:1,title:'Coordinated milk replenishment',agent:'Shared Coordinator',impact:'EGP 486,400',risk:'High',confidence:96,status:'Pending',reason:'Prevents projected stockouts across 3 stores and uses available excess inventory.'},
    {id:2,title:'Transfer excess dates to Zamalek',agent:'Inventory Agent',impact:'EGP 68,000',risk:'Low',confidence:93,status:'Pending',reason:'Moves 840 units from a surplus warehouse before Ramadan demand peaks.'},
    {id:3,title:'Switch logistics carrier',agent:'Logistics Agent',impact:'EGP 31,200',risk:'Medium',confidence:88,status:'Pending',reason:'Swift Logistics meets the committed delivery window at a lower expected delay cost.'},
  ]
  const [items,setItems] = useState(()=>readJson<Approval[]>('adaptix_approvals',seed))
  const [notice,setNotice]=useState('')
  const update=(id:number,status:Approval['status'])=>{
    const next=items.map(x=>x.id===id?{...x,status}:x);setItems(next);localStorage.setItem('adaptix_approvals',JSON.stringify(next));setNotice(`${status==='Approved'? 'Approved and sent to simulated ERP':'Action '+status.toLowerCase()}. Audit event recorded.`)
  }
  return <><PageHeader title="Approval Center" description="Human oversight for high-impact and uncertain decisions" actions={<button className="secondary"><SlidersHorizontal size={15}/> Policy settings</button>}/>{notice&&<div className="notice success"><Check size={16}/>{notice}</div>}<div className="approval-list">{items.map(a=><Card key={a.id} title={a.title} subtitle={`Owned by ${a.agent}`} action={<span className={`badge ${a.status==='Pending'?'medium':a.status==='Approved'?'low':'high'}`}>{a.status}</span>}><div className="approval-body"><div><span>Business reason</span><strong>{a.reason}</strong></div><div><span>Financial impact</span><strong>{a.impact}</strong></div><div><span>Risk</span><strong>{a.risk}</strong></div><div><span>Confidence</span><strong>{a.confidence}%</strong></div></div>{a.status==='Pending'&&<div className="card-actions"><button className="secondary" onClick={()=>update(a.id,'Rejected')}>Reject</button><button className="secondary" onClick={()=>update(a.id,'Deferred')}>Defer</button><button className="primary" onClick={()=>update(a.id,'Approved')}>Approve & execute <ArrowRight size={15}/></button></div>}</Card>)}</div></>
}

function Analytics() {
  const reports=['Demand Forecast','Inventory Health','Stockout','Supplier Performance','Procurement Spend','Logistics Performance','Agent Performance','Optimization Impact']
  const [report,setReport]=useState(reports[0])
  return <><PageHeader title="Analytics & Reports" description="Reports generated from the active application dataset" actions={<button className="primary" onClick={()=>window.print()}><Download size={15}/> Print / export</button>}/><div className="report-tabs">{reports.map(r=><button key={r} className={report===r?'active':''} onClick={()=>setReport(r)}>{r}</button>)}</div><div className="kpi-grid four"><div className="kpi"><span>Forecast accuracy</span><strong>94.2%</strong></div><div className="kpi"><span>Fill rate</span><strong>96.8%</strong></div><div className="kpi"><span>Stockout risk</span><strong>2.1%</strong></div><div className="kpi"><span>Cost avoided</span><strong>EGP 184K</strong></div></div><Card title={`${report} Report`} subtitle="January 2026 – current period"><div className="chart large"><ResponsiveContainer width="100%" height="100%"><LineChart data={trendData}><CartesianGrid strokeDasharray="3 3" stroke="#20283a"/><XAxis dataKey="name" stroke="#7f8aa3"/><YAxis stroke="#7f8aa3"/><Tooltip/><Legend/><Line type="monotone" dataKey="demand" stroke="#37b8ee" strokeWidth={3}/><Line type="monotone" dataKey="inventory" stroke="#9b8cff" strokeWidth={3}/></LineChart></ResponsiveContainer></div></Card></>
}

function DataManagement() {
  const [upload,setUpload]=useState('')
  const [notice,setNotice]=useState('')
  const importData=()=>{setNotice('CSV validation completed: 420 records valid, 3 duplicates detected, 0 missing required values.');setUpload('')}
  return <><PageHeader title="Data Management" description="Import, validate and monitor operational datasets" actions={<button className="primary" onClick={()=>document.getElementById('file')?.click()}><UploadCloud size={15}/> Upload data</button>}/>{notice&&<div className="notice success"><Check size={16}/>{notice}</div>}<input id="file" type="file" hidden onChange={e=>setUpload(e.target.files?.[0]?.name||'')}/><div className="grid-2"><Card title="Data quality" subtitle="Latest demo dataset"><div className="quality"><div className="quality-ring">96</div><div><strong>Excellent quality</strong><p>420 records · 3 duplicates · 0 missing values</p></div></div></Card><Card title="Import data" subtitle="CSV or Excel · preview before commit"><div className="drop-zone" onDragOver={e=>e.preventDefault()}><UploadCloud size={26}/><strong>{upload||'Drop a file here or choose a dataset'}</strong><span>Products, sales, inventory, suppliers or logistics</span><button className="secondary" onClick={importData}>Validate & import</button></div></Card></div><Card title="Import history" subtitle="Recent data operations"><Table headers={['Dataset','Source','Records','Quality','Imported','Status']} rows={[['Cairo demo data','Seed dataset','420','96/100','Today 09:12','<span class=\\"badge low\\">Completed</span>'],['Sales history','CSV','18,240','93/100','Yesterday','<span class=\\"badge low\\">Completed</span>']]}/></Card></>
}

function Integrations() {
  const items=[['ERP','Demo ERP Adapter','Read/write enabled','Simulated'],['POS','Cairo POS','Sales and inventory','Simulated'],['WMS','Demo Warehouse System','Inventory only','Simulated'],['TMS','Route capacity feed','Shipments and carriers','Not configured'],['REST API','Custom adapter','Pending configuration','Not configured']]
  return <><PageHeader title="Integrations" description="Adapters for enterprise systems · Demo connectors are explicitly simulated" actions={<button className="primary"><Layers3 size={15}/> Add integration</button>}/><div className="integration-grid">{items.map(([name,adapter,data,status])=> <Card key={name} title={name} subtitle={adapter} action={<span className={status==='Simulated'?'status-live':'status-off'}><i/>{status}</span>}><p className="integration-data">{data}</p><div className="card-actions"><button className="secondary">Configure</button><button className="secondary"><RefreshCw size={14}/> Sync now</button></div></Card>)}</div></>
}

function Notifications() {
  const [filter,setFilter]=useState('All')
  const items=[
    {severity:'critical',category:'Stockout',title:'Milk stockout risk',text:'Nasr City Store · 68 units on hand · 3 days remaining',time:'8 min ago'},
    {severity:'warning',category:'Demand',title:'Ramadan demand spike',text:'Dates demand forecast increased across 8 stores',time:'24 min ago'},
    {severity:'warning',category:'Supplier',title:'Supplier delay',text:'Delta Harvest expected 2 days late',time:'1 hr ago'},
    {severity:'info',category:'Approval',title:'Approval required',text:'Coordinated replenishment has EGP 486K impact',time:'2 hrs ago'},
  ]
  const filtered=items.filter(x=>filter==='All'||x.category===filter)
  return <><PageHeader title="Notifications" description="Operational alerts and recommended actions" actions={<button className="secondary">Mark all read</button>}/><div className="toolbar"><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Stockout</option><option>Demand</option><option>Supplier</option><option>Approval</option></select></div><Card title={`${filtered.length} notifications`}><div className="notification-list">{filtered.map(x=><div className="notification-row" key={x.title}><i className={x.severity}/><div><strong>{x.title}</strong><p>{x.text}</p></div><span>{x.time}</span><button className="table-action">Resolve</button></div>)}</div></Card></>
}

function Audit() {
  const [search,setSearch]=useState('')
  const rows=[
    ['Today 09:42','Ahmed Mostafa','Agent execution','Demand Forecasting','Forecast completed','Success'],
    ['Today 09:38','Ahmed Mostafa','Login','Session','Supply Chain Manager signed in','Success'],
    ['Today 09:31','Ahmed Mostafa','Optimization','Coordinator','Plan 1 selected','Success'],
    ['Yesterday 16:22','Mona Ali','Approval','PO-1048','Approval requested','Pending'],
  ].filter(r=>r.join(' ').toLowerCase().includes(search.toLowerCase()))
  return <><PageHeader title="Audit Trail" description="Append-only history of important system operations" actions={<button className="secondary"><Download size={15}/> Export audit log</button>}/><div className="toolbar"><label className="search-label"><Search size={16}/><input placeholder="Search audit events" value={search} onChange={e=>setSearch(e.target.value)}/></label></div><Card title="System activity" subtitle="Demonstration audit records"><Table headers={['Timestamp','User','Action','Entity','Outcome','Status']} rows={rows.map(r=>[r[0],r[1],r[2],r[3],r[4],<span className={`badge ${r[5]==='Success'?'low':'medium'}`}>{r[5]}</span>])}/></Card></>
}

function Company() {
  return <><PageHeader title="Company Profile" description="Active company settings and operating network" actions={<button className="primary">Edit profile</button>}/><div className="grid-2"><Card title="Cairo Foods Retail" subtitle="Illustrative company profile"><div className="profile-details"><div><span>Industry</span><strong>Grocery Retail</strong></div><div><span>Country</span><strong>Egypt</strong></div><div><span>Currency</span><strong>Egyptian Pound (EGP)</strong></div><div><span>Operating model</span><strong>Retail</strong></div><div><span>Logistics</span><strong>Third-party logistics</strong></div><div><span>Target service level</span><strong>97%</strong></div></div></Card><Card title="Network" subtitle="Configured operating footprint"><div className="network-stats"><div><strong>20</strong><span>Stores</span></div><div><strong>4</strong><span>Warehouses</span></div><div><strong>18</strong><span>Suppliers</span></div></div></Card></div></>
}

function Team() {
  const [role,setRole]=useState('Supply Chain Manager')
  return <><PageHeader title="Team & Permissions" description="Role-based access for the Cairo Foods workspace" actions={<button className="primary"><Users size={15}/> Invite member</button>}/><div className="grid-2"><Card title="Team members" subtitle="4 active users"><Table headers={['Member','Role','Status']} rows={[['Ahmed Mostafa','Supply Chain Manager','Active'],['Mona Ali','Procurement Manager','Active'],['Omar Hassan','Inventory Manager','Active'],['Layla Karim','Viewer','Active']]}/></Card><Card title="Role explorer" subtitle="Permission preview"><label>Role<select value={role} onChange={e=>setRole(e.target.value)}><option>Super Admin</option><option>Company Admin</option><option>Supply Chain Manager</option><option>Inventory Manager</option><option>Procurement Manager</option><option>Logistics Manager</option><option>Viewer</option></select></label><div className="permission-list">{['View operating data','Approve low-impact actions','Approve high-impact actions','Change company policy','Manage integrations','Manage team'].map((p,i)=><div key={p}><span>{p}</span>{role==='Viewer' ? i<2&&<Check size={15}/> : role==='Supply Chain Manager' ? i<4&&<Check size={15}/> : <Check size={15}/>}</div>)}</div></Card></div></>
}

function Settings() {
  const [saving,setSaving]=useState('')
  const save=()=>{setSaving('Policy settings saved. High-impact policy changes require approval.')}
  return <><PageHeader title="Settings" description="Operational policies and application preferences" actions={<button className="primary" onClick={save}>Save changes</button>}/>{saving&&<div className="notice success"><Check size={16}/>{saving}</div>}<div className="grid-2"><Card title="Adaptive policy" subtitle="Transparent rule configuration"><div className="form-grid"><label>Safety-stock multiplier<input defaultValue="1.25"/></label><label>Target service level<input defaultValue="97%"/></label><label>Approval threshold<input defaultValue="EGP 100,000"/></label><label>Risk tolerance<select defaultValue="Balanced"><option>Conservative</option><option>Balanced</option><option>Growth</option></select></label></div></Card><Card title="Supplier scoring weights" subtitle="Must total 100%"><label className="range-label"><span>Reliability <strong>35%</strong></span><input type="range" defaultValue="35"/></label><label className="range-label"><span>Price <strong>25%</strong></span><input type="range" defaultValue="25"/></label><label className="range-label"><span>Lead time <strong>20%</strong></span><input type="range" defaultValue="20"/></label><label className="range-label"><span>Capacity & quality <strong>20%</strong></span><input type="range" defaultValue="20"/></label></Card></div></>
}

function Help() {
  return <><PageHeader title="Help & Support" description="Guided product support and demo resources"/><div className="grid-2"><Card title="Ramadan demo journey" subtitle="A complete guided scenario"><ol className="help-list"><li>Open the Command Center.</li><li>Review the four agent findings.</li><li>Run the shared coordinator.</li><li>Approve the replenishment plan.</li><li>Observe ERP write-back and audit events.</li><li>Run a what-if simulation.</li></ol></Card><Card title="Support" subtitle="Contact and documentation"><div className="support-links"><button>Documentation <ArrowRight size={15}/></button><button>Replay onboarding <ArrowRight size={15}/></button><button>Reset demo data <ArrowRight size={15}/></button></div></Card></div></>
}

function Platform() {
  const [companies, setCompanies] = useState([
    { name: 'Cairo Foods Retail', country: 'Egypt', users: 4, status: 'Active' },
    { name: 'Delta Distribution', country: 'Egypt', users: 8, status: 'Active' },
    { name: 'Giza Supply Group', country: 'Egypt', users: 3, status: 'Trial' },
  ])
  const [notice, setNotice] = useState('')
  const addCompany = () => {
    setCompanies([...companies, { name: 'New Demo Company', country: 'Egypt', users: 1, status: 'Trial' }])
    setNotice('New company workspace created. Assign a Company Admin before inviting users.')
  }
  return <>
    <PageHeader title="Platform Control" description="Project-owner management for ADAPTIX customers" actions={<button className="primary" onClick={addCompany}><Building2 size={15}/> Add company</button>}/>
    {notice && <div className="notice success"><Check size={16}/>{notice}</div>}
    <div className="kpi-grid four">
      <div className="kpi"><span>Active companies</span><strong>{companies.filter(x => x.status === 'Active').length}</strong></div>
      <div className="kpi"><span>Trial workspaces</span><strong>{companies.filter(x => x.status === 'Trial').length}</strong></div>
      <div className="kpi"><span>Total users</span><strong>{companies.reduce((sum, company) => sum + company.users, 0)}</strong></div>
      <div className="kpi"><span>Platform status</span><strong className="green-text">Healthy</strong></div>
    </div>
    <Card title="Customer companies" subtitle="Each company receives its own isolated workspace">
      <Table headers={['Company','Country','Users','Status','Action']} rows={companies.map(company => [
        company.name,
        company.country,
        String(company.users),
        <span key="status" className={`badge ${company.status === 'Active' ? 'low' : 'medium'}`}>{company.status}</span>,
        <button key="action" className="table-action" onClick={() => setNotice(`${company.name} selected for project-admin management.`)}>Manage</button>
      ])}/>
    </Card>
  </>
}

function Generic({name}:{name:string}) {
  return <><PageHeader title={name} description="ADAPTIX operating workspace"/><Card title={`${name} workspace`} subtitle="No dead navigation in this prototype"><div className="empty-state"><BrainCircuit size={32}/><h2>{name} is ready</h2><p>This module uses the active Cairo Foods demo dataset.</p></div></Card></>
}

export default App
