import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUp, ArrowUpRight, BookOpen, CheckCheck, ChevronDown, FileText,
  Languages, Menu, ScanText, X,
} from 'lucide-react'
import { copy, type Language } from './copy'
import { sample } from './notices'
import { Reader, SampleChoice } from './Reader'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/lora'
import '@fontsource-variable/noto-sans-telugu'
import './style.css'

function Header({ lang, setLang }: { lang: Language, setLang: (lang: Language) => void }) {
  const t = copy[lang]
  const [open, toggle] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  return <header onKeyDown={event => {
    if (open && event.key === 'Escape') {
      toggle(false)
      menu.current?.focus()
    }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) toggle(false) }}>
    <a href="#reader" className="skip">{t.skip}</a>
    <div className="wrap bar">
      <a className="brand" href="#home" onClick={() => toggle(false)}>
        <img width="39" height="39" src="./scales.svg" alt="" />{t.brand}
      </a>
      <div className="languages" role="group" aria-label={t.language}>
        <Languages size={19}/>
        {(['en', 'te'] as const).map(l =>
          <button key={l} lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
            {l === 'en' ? 'English' : 'తెలుగు'}
          </button>)}
      </div>
      <button ref={menu} className="hamburger square" aria-label={t.menu}
        aria-controls="nav" aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? <X/> : <Menu/>}
      </button>
      <nav id="nav" className={open ? 'open' : ''}>
        {(['reader', 'how', 'faq'] as const).map(id =>
          <a key={id} href={'#' + id} onClick={() => toggle(false)}>{t[id]}</a>)}
      </nav>
    </div>
  </header>
}

function Guidance({ lang }: { lang: Language }) {
  const t = copy[lang]
  const icons = [FileText, ScanText, CheckCheck]
  return <>
    <section className="guide" id="how" tabIndex={-1}>
      <div className="wrap">
        <h2>{t.how}</h2>
        <div className="steps">
          {t.steps.map(([name, text], i) => {
            const Icon = icons[i]!
            return <div key={i}>
              <Icon size={25} /><h3>{name}</h3><p>{text}</p>
            </div>
          })}
        </div>
      </div>
    </section>
    <section className="wrap questions" id="faq" tabIndex={-1}>
      <h2>{t.faqTitle}</h2>
      <div>{t.questions.map(([question, answer], i) =>
        <details key={i}><summary>{question}<ChevronDown size={19}/></summary><p>{answer}</p></details>)}</div>
    </section>
    <footer>
      <div className="wrap">
        <p>{t.independent}</p>
        <a href="https://services.ecourts.gov.in/ecourtindia_v6/" target="_blank" rel="noopener noreferrer">
          {t.openCourt}<ArrowUpRight size={16}/><span className="sr">{t.external}</span>
        </a>
        <a href="#home">{t.top}<ArrowUp size={16}/></a>
      </div>
    </footer>
  </>
}

function preferredLanguage(): Language {
  try { return localStorage.getItem('notice-language') === 'te' ? 'te' : 'en' }
  catch { return 'en' }
}

function App() {
  const [lang, setLang] = useState<Language>(preferredLanguage)
  const t = copy[lang]
  const [index, setIndex] = useState(0)
  const notice = useMemo(() => sample(index), [index])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.brand + ' · ' + t.reader
    try { localStorage.setItem('notice-language', lang) } catch { /* Storage is optional. */ }
  }, [lang, t])
  return <div id="home">
    <Header lang={lang} setLang={setLang}/>
    <main>
      <section className="hero">
        <div className="wrap">
          <h1>{t.title}<br/>{t.emphasis}</h1>
          <p>{t.intro}</p>
          <div className="actions">
            <a className="btn primary" href="#reader" onClick={() => setIndex(0)}><BookOpen/>{t.sample}</a>
            <a className="btn" href="#how">{t.how}<ChevronDown/></a>
          </div>
        </div>
      </section>
      <section id="reader" className="wrap workspace" tabIndex={-1} aria-labelledby="reader-title">
        <div className="workspace-head">
          <h2 id="reader-title">{t.reader}</h2>
          <span className="tag">{t.sampleTag}</span>
          <SampleChoice lang={lang} index={index} change={setIndex}/>
        </div>
        <Reader key={index} lang={lang} notice={notice}/>
      </section>
    </main>
    <Guidance lang={lang} />
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
