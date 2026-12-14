import { useState } from 'react'
import { Navigate, NavLink, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Binary,
  Calculator,
  Check,
  Copy,
  Gauge,
  History as HistoryIcon,
  Info,
  LayoutDashboard,
  Languages,
  Menu,
  Network,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { calculateSubnet, type SubnetResult } from './lib/subnet'
import { addHistory, loadHistory, saveHistory, type HistoryEntry } from './lib/history'
import { toBinaryOctets } from './lib/ipv4'
import { translateSubnetError, useLanguage } from './lib/language'
import { LanguageProvider } from './lib/language-provider'
import { WelcomeSection } from './components/WelcomeSection'

const COPYRIGHT_YEAR = new Date().getFullYear()

const navItems = [
  { to: '/', label: 'navDashboard', icon: LayoutDashboard },
  { to: '/calculator', label: 'navCalculator', icon: Calculator },
  { to: '/binary', label: 'navBinary', icon: Binary },
  { to: '/history', label: 'navHistory', icon: HistoryIcon },
  { to: '/about', label: 'navAbout', icon: Info },
] as const

function Layout({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, t } = useLanguage()
  const [open, setOpen] = useState(false)
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><img src="/calnet-mark.svg" alt="" /></div>
          <div>
            <strong>CalNet</strong>
            <span>{t.brandDescriptor}</span>
          </div>
        </div>
        <button className="sidebar-close" onClick={() => setOpen(false)} aria-label={t.closeNavigation}><X size={20} /></button>
        <nav className="nav-list">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} />
              <span>{t[label]}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div><strong>{t.sidebarFooterTitle}</strong><small>{t.sidebarFooterSubtitle}</small></div>
        </div>
      </aside>
      {open && <button className="overlay" aria-label={t.closeOverlay} onClick={() => setOpen(false)} />}
      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setOpen(true)} aria-label={t.openNavigation}><Menu size={21} /></button>
          <div className="topbar-breadcrumb"><strong>CalNet</strong><b>·</b><span>{t.networkStudio}</span></div>
          <label className="language-picker">
            <Languages size={16} aria-hidden="true" />
            <span className="sr-only">{t.languageLabel}</span>
            <select aria-label={t.languageLabel} value={language} onChange={(event) => setLanguage(event.target.value === 'id' ? 'id' : 'en')}>
              <option value="id">{t.languageIndonesia}</option>
              <option value="en">{t.languageEnglish}</option>
            </select>
          </label>
        </header>
        <div className="page">{children}</div>
      </main>
    </div>
  )
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)
  return (
    <button
      className="icon-button copy-button"
      title={copied ? t.copied : label === 'Copy' ? t.copy : label}
      onClick={async () => {
        await copyText(value)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1400)
      }}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
    </button>
  )
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="page-heading">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
      {action}
    </div>
  )
}

const DEFAULT_IP = '192.168.1.10'
const DEFAULT_CIDR = '24'

function CalculatorPage({ initial, onCalculated }: { initial?: SubnetResult; onCalculated?: (result: SubnetResult) => void }) {
  const { language, t } = useLanguage()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const openedId = searchParams.get('open')
  const opened = openedId ? loadHistory().find((entry) => entry.id === openedId)?.result : undefined
  const queryIp = searchParams.get('ip')
  const queryCidr = searchParams.get('cidr')
  const queried = queryIp && queryCidr ? calculateSubnet(queryIp, queryCidr) : null
  const starting = opened ?? (queried?.ok ? queried.data : undefined) ?? initial ?? calculateSubnet(DEFAULT_IP, DEFAULT_CIDR).data!
  const [ip, setIp] = useState(starting.ipAddress)
  const [cidr, setCidr] = useState(String(starting.cidrPrefix))
  const [result, setResult] = useState<SubnetResult | null>(starting)
  const [error, setError] = useState('')

  function calculate(save = true) {
    const output = calculateSubnet(ip, cidr)
    if (!output.ok) {
      setError(output.error)
      setResult(null)
      return
    }
    setError('')
    setResult(output.data)
    if (save) onCalculated?.(output.data)
  }

  const fields: { label: string; value: string }[] = result ? [
    { label: t.ipAddress, value: result.ipAddress },
    { label: t.networkAddress, value: result.networkAddress },
    { label: t.usableHostRange, value: `${result.firstUsableHost} – ${result.lastUsableHost}` },
    { label: t.broadcastAddress, value: result.broadcastAddress },
    { label: t.subnetMask, value: result.subnetMask },
    { label: t.wildcardMask, value: result.wildcardMask },
    { label: t.totalIpAddresses, value: result.totalAddresses.toLocaleString(language === 'id' ? 'id-ID' : 'en-US') },
    { label: t.usableHostCount, value: result.usableHostCount.toLocaleString(language === 'id' ? 'id-ID' : 'en-US') },
    { label: t.cidrPrefix, value: `/${result.cidrPrefix}` },
    { label: t.networkBits, value: String(result.networkBits) },
    { label: t.hostBits, value: String(result.hostBits) },
  ] : []
  const behaviorTitle = result ? ({
    'Normal subnet': t.normalSubnet,
    'Point-to-point subnet': t.pointToPointSubnet,
    'Single-host route': t.singleHostRoute,
    'Full IPv4 address space': t.fullIpv4Space,
  })[result.behavior] : ''
  const behaviorDescription = result?.cidrPrefix === 31
    ? t.rfc3021Description
    : result?.cidrPrefix === 32
      ? t.singleHostDescription
      : result?.cidrPrefix === 0
        ? t.fullIpv4Description
        : t.reservedAddressDescription

  return (
    <div>
      <PageHeading eyebrow={t.networkAnalysis} title={t.calculatorTitle} description={t.calculatorDescription} />
      <section className="calculator-grid">
        <form className="panel input-panel" onSubmit={(event) => { event.preventDefault(); calculate() }}>
          <div className="panel-heading"><div><span className="panel-kicker">{t.configuration}</span><h2>{t.networkParameters}</h2></div><Gauge size={19} /></div>
          <label className="field-label">{t.ipv4Address}</label>
          <div className="input-wrap"><Search size={17} /><input value={ip} onChange={(e) => setIp(e.target.value)} placeholder="192.168.1.10" /></div>
          <label className="field-label">{t.cidrPrefix}</label>
          <div className="cidr-row">
            <span>/</span>
            <input value={cidr} onChange={(e) => setCidr(e.target.value)} inputMode="numeric" />
          </div>
          {error && <div className="error-box">{translateSubnetError(error, language)}</div>}
          <button type="submit" className="primary-button"><Calculator size={17} /> {t.calculateButton}</button>
          <button type="button" className="text-button" onClick={() => { setIp(DEFAULT_IP); setCidr(DEFAULT_CIDR); setError(''); setResult(null) }}>{t.resetExample}</button>
        </form>

        <div className="panel results-panel">
          <div className="panel-heading">
            <div><span className="panel-kicker">{t.results}</span><h2>{t.subnetInformation}</h2></div>
            <div className="results-heading-actions">
              {result && <span className="results-cidr">{result.ipAddress}/{result.cidrPrefix}</span>}
              {result && (
                <button
                  className="secondary-button binary-link-button"
                  onClick={() => navigate(`/binary?ip=${encodeURIComponent(result.ipAddress)}&cidr=${result.cidrPrefix}`)}
                >
                  <Binary size={15} /><span>{t.viewBinary}</span>
                </button>
              )}
              {result && <button className="secondary-button" onClick={() => copyText(fields.map(({ label, value }) => `${label}: ${value}`).join('\n'))}><Copy size={15} /> {t.copyAll}</button>}
            </div>
          </div>
          {result ? (
            <div className="result-table">
              {fields.map(({ label, value }) => (
                <div className={`result-row ${label === t.networkAddress ? 'result-row-network' : ''}`} key={label}>
                  <span>{label}</span><strong>{value}</strong><CopyButton value={value} />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-results"><div className="empty-icon"><Network size={25} /></div><h3>{t.readyToCalculate}</h3><p>{t.enterAddressPrompt}</p></div>
          )}
        </div>
      </section>
      {result && (
        <div className="behavior-card">
          <span className="behavior-icon"><Info size={18} /></span>
          <div><strong>{behaviorTitle}</strong><p>{behaviorDescription}</p></div>
        </div>
      )}
    </div>
  )
}

function DashboardPage() {
  const navigate = useNavigate()

  return (
    <div className="dashboard-full">
      <WelcomeSection
        onStart={() => navigate('/calculator')}
        onExplore={() => navigate('/binary')}
        onCalculate={(ip, cidr) => navigate(`/calculator?ip=${encodeURIComponent(ip)}&cidr=${encodeURIComponent(cidr)}`)}
      />
    </div>
  )
}

function BinaryPage({ result }: { result: SubnetResult | null }) {
  const { language, t } = useLanguage()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryIp = searchParams.get('ip')
  const queryCidr = searchParams.get('cidr')
  const hasQuery = queryIp !== null || queryCidr !== null
  const queried = hasQuery && queryIp !== null && queryCidr !== null
    ? calculateSubnet(queryIp, queryCidr)
    : null
  const queryError = !hasQuery
    ? ''
    : queried === null
      ? t.missingBinaryQuery
      : queried.ok
        ? ''
        : translateSubnetError(queried.error, language)

  if (queryError) {
    return (
      <div>
        <PageHeading
          eyebrow={t.bitLevelAnalysis}
          title={t.binaryVisualization}
          description={t.binaryDescription}
          action={<button className="secondary-button" onClick={() => navigate('/calculator')}><Calculator size={15} /> {t.openCalculator}</button>}
        />
        <div className="behavior-card"><div><strong>{t.invalidBinaryTitle}</strong><p>{queryError}</p></div></div>
      </div>
    )
  }

  const active = queried?.ok ? queried.data : result ?? calculateSubnet(DEFAULT_IP, DEFAULT_CIDR).data!
  const rows = [
    [t.ipAddress, active.ipValue],
    [t.subnetMask, active.subnetMaskValue],
    [t.networkAddress, active.networkAddressValue],
    [t.wildcardMask, active.wildcardMaskValue],
  ] as const

  return (
    <div>
      <PageHeading eyebrow={t.bitLevelAnalysis} title={t.binaryVisualization} description={t.binaryDescription} />
      <section className="panel binary-panel">
        <div className="panel-heading"><div><span className="panel-kicker">{t.representation32}</span><h2>{active.ipAddress}/{active.cidrPrefix}</h2></div><div className="legend"><span><i className="network-key" /> {t.network}</span><span><i className="host-key" /> {t.host}</span></div></div>
        <div className="binary-list">
          {rows.map(([label, value]) => (
            <div className="binary-row" key={label}>
              <div className="binary-label"><span>{label}</span><strong>{ipv4String(value)}</strong></div>
              <div className="octets">
                {toBinaryOctets(value).map((octet, index) => (
                  <div className="octet" key={index}>
                    {[...octet].map((bit, bitIndex) => {
                      const absoluteIndex = index * 8 + bitIndex
                      return <span key={bitIndex} className={absoluteIndex < active.cidrPrefix ? 'network-bit' : 'host-bit'}>{bit}</span>
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="binary-info-grid">
        <div className="panel info-card"><span className="panel-kicker">{t.prefix}</span><h3>/{active.cidrPrefix} CIDR</h3><p>{t.prefixExplanation} <strong>{active.networkBits} {t.bits}</strong> {t.identifyNetwork}</p></div>
        <div className="panel info-card"><span className="panel-kicker">{t.hostPortion}</span><h3>{active.hostBits} {t.bits}</h3><p>{t.remaining} <strong>{active.hostBits} {t.bits}</strong> {t.identifyHosts}</p></div>
        <div className="panel info-card"><span className="panel-kicker">{t.subnetMask}</span><h3>{active.subnetMask}</h3><p>{t.maskExplanation}</p></div>
      </section>
    </div>
  )
}

function ipv4String(value: number) {
  return [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join('.')
}

function HistoryPage({ history, setHistory }: { history: HistoryEntry[]; setHistory: (entries: HistoryEntry[]) => void }) {
  const { language, t } = useLanguage()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const filtered = history.filter((entry) => `${entry.result.ipAddress}/${entry.result.cidrPrefix}`.includes(search))
  function remove(id: string) {
    const next = history.filter((entry) => entry.id !== id)
    saveHistory(next)
    setHistory(next)
  }
  return (
    <div>
      <PageHeading eyebrow={t.localStorage} title={t.historyTitle} description={t.historyDescription} action={history.length > 0 ? <button className="danger-button" onClick={() => { saveHistory([]); setHistory([]) }}><Trash2 size={16} /> {t.clearAll}</button> : undefined} />
      <div className="history-toolbar"><div className="input-wrap"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.searchHistory} /></div><span>{filtered.length} {filtered.length === 1 ? t.resultSingular : t.resultPlural}</span></div>
      <section className="panel history-panel">
        {filtered.length ? <div className="history-table">
          <div className="history-header"><span>{t.historyNetwork}</span><span>{t.subnetDetails}</span><span>{t.calculated}</span><span /></div>
          {filtered.map((entry) => (
            <div className="history-row" key={entry.id}>
              <button className="history-network" onClick={() => navigate(`/calculator?open=${encodeURIComponent(entry.id)}`)}><span className="recent-icon"><Network size={16} /></span><strong>{entry.result.ipAddress}/{entry.result.cidrPrefix}</strong></button>
              <div><strong>{entry.result.networkAddress}</strong><span>{t.networkAddress}</span></div>
              <div><strong>{new Date(entry.timestamp).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US')}</strong><span>{new Date(entry.timestamp).toLocaleTimeString(language === 'id' ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</span></div>
              <button className="icon-button delete-button" aria-label={t.deleteCalculation} onClick={() => remove(entry.id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div> : <div className="empty-results"><div className="empty-icon"><HistoryIcon size={25} /></div><h3>{t.noSavedCalculations}</h3><p>{t.calculationsAppear}</p></div>}
      </section>
    </div>
  )
}

function AboutPage() {
  const { t } = useLanguage()
  return (
    <section className="about-page">
      <div className="about-copy">
        <h1>{t.aboutTitle}</h1>
        <h2>{t.aboutLead}</h2>
        {t.aboutBody.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
      <footer className="about-copyright">© {COPYRIGHT_YEAR} CalNet. All rights reserved.</footer>
    </section>
  )
}

function AppContent() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory())
  const [latest, setLatest] = useState<SubnetResult | null>(null)

  function saveCalculation(result: SubnetResult) {
    setLatest(result)
    setHistory(addHistory(result))
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/calculator" element={<CalculatorPage initial={latest ?? undefined} onCalculated={saveCalculation} />} />
        <Route path="/ipv6" element={<Navigate to="/calculator" replace />} />
        <Route path="/binary" element={<BinaryPage result={latest} />} />
        <Route path="/history" element={<HistoryPage history={history} setHistory={setHistory} />} />
        <Route path="/about" element={<AboutPage />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  )
}
