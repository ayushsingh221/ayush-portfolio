import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight, FileText, List, Maximize2, X } from 'lucide-react'
import { m } from 'framer-motion'
import { caseStudyHref, caseStudyProjects as projects, projectBehanceUrl } from '../data/projects'
import type { Project } from '../data/projects'
import { ProductArt } from './ProductArt'
import { TabStrip } from './TabStrip'
import { Reveal } from './ui/Reveal'

function Wireframe({ name, detail, flow, mobile }: { name: string; detail?: boolean; flow: string[]; mobile?: boolean }) {
  return <figure className="wireframe">
    {mobile ? <div className="wire-mobile-stage" aria-hidden="true"><div className="wire-phone">
      <i /><strong>{name}</strong><div className="wire-search">{detail ? 'Clinic & specialist' : 'Specialty search'}</div>
      <div className="wire-tiles"><i /><i /><i /></div><div className="wire-lines"><span>{detail ? 'Available times' : 'Available clinician'}</span><span>{detail ? 'Review appointment' : 'Earliest appointment'}</span></div>
    </div></div> : <div className="wire-window" aria-hidden="true"><div className="wire-top"><i /><i /><i /></div>
      <div className="wire-inner"><aside><span /><span /><span /><span /></aside><div className="wire-page">
        <strong>{name}</strong>
        {detail ? <div className="wire-split"><div><FileText /><i /><i /><span>{flow[2]}</span></div><div><List /><i /><i /><span>{flow[3]}</span></div></div>
          : <><div className="wire-tiles"><i /><i /><i /></div><div className="wire-lines"><span>{flow[0]}</span><span>{flow[1]}</span></div></>}
      </div></div></div>}
    <figcaption>{name}</figcaption>
  </figure>
}

type Block = { id: string; title: string; body: ReactNode }

function buildBlocks(project: Project, solution: ReactNode): Block[] {
  const p = project
  const blocks: (Block | false | undefined)[] = [
    { id: 'overview', title: 'Project overview', body: <>
      <p className="lead">{p.overview}</p>
      <dl className="case-facts">
        <div><dt>Category</dt><dd>{p.category}</dd></div>
        {p.role && <div><dt>Role</dt><dd>{p.role}</dd></div>}
        {p.projectType && <div><dt>Type</dt><dd>{p.projectType}</dd></div>}
        {p.timeline && <div><dt>Timeline</dt><dd>{p.timeline}</dd></div>}
        <div><dt>Focus</dt><dd>{p.tags.join(' · ')}</dd></div>
      </dl>
    </> },
    { id: 'problem', title: 'Problem statement', body: <>
      <p>{p.problem}</p>
      <h3>Pain points</h3>
      <ul className="bullets">{p.painPoints.map(x => <li key={x}>{x}</li>)}</ul>
      {p.id !== 'closepilot-ai' && <p className="note">These design assumptions are open for research validation.</p>}
    </> },
    { id: 'research', title: 'Research & discovery', body: <>
      <h3>Research question</h3>
      <blockquote className="pull-quote">{p.researchQuestion}</blockquote>
      {p.researchEvidence && <p>{p.researchEvidence}</p>}
    </> },
    p.personas?.length ? { id: 'personas', title: 'User personas', body: <div className="persona-grid">
      {p.personas.map(persona => <div className="card persona" key={persona.name}>
        <h3>{persona.name}</h3><p>{persona.summary}</p>
        <h4>Goals</h4><ul className="bullets">{persona.goals.map(g => <li key={g}>{g}</li>)}</ul>
        <h4>Frustrations</h4><ul className="bullets">{persona.frustrations.map(f => <li key={f}>{f}</li>)}</ul>
      </div>)}
    </div> } : { id: 'users', title: 'Target users', body: <ul className="tag-list">{p.users.map(u => <li key={u} className="tag tag-lg">{u}</li>)}</ul> },
    p.empathyMap && { id: 'empathy', title: 'Empathy mapping', body: <div className="empathy-grid">
      {(['says', 'thinks', 'does', 'feels'] as const).map(k => <div className="card empathy" key={k}>
        <h3>{k[0].toUpperCase() + k.slice(1)}</h3><ul className="bullets">{p.empathyMap![k].map(x => <li key={x}>{x}</li>)}</ul>
      </div>)}
    </div> },
    !!p.journey?.length && { id: 'journey', title: 'User journey', body: <div className="table-wrap"><table className="journey">
      <thead><tr><th>Stage</th><th>Action</th><th>Feeling</th><th>Opportunity</th></tr></thead>
      <tbody>{p.journey.map(j => <tr key={j.stage}><th scope="row">{j.stage}</th><td>{j.action}</td><td>{j.feeling}</td><td>{j.opportunity}</td></tr>)}</tbody>
    </table></div> },
    !!p.informationArchitecture?.length && { id: 'ia', title: 'Information architecture', body: <ul className="ia-tree">
      {p.informationArchitecture.map(n => <li key={n.area}><strong>{n.area}</strong><ul>{n.children.map(c => <li key={c}>{c}</li>)}</ul></li>)}
    </ul> },
    { id: 'flow', title: 'User flow', body: <ol className="flow-list">{p.flow.map((step, i) => <li key={step}>
      <span><b>{i + 1}</b>{step}</span>{i < p.flow.length - 1 && <ChevronRight size={15} aria-hidden="true" />}
    </li>)}</ol> },
    { id: 'wireframes', title: 'Wireframes', body: <div className="wireframes">
      {p.screens.map((name, i) => <Wireframe key={name} name={name} flow={p.flow} detail={i === 1} mobile={p.id === 'practo-redesign'} />)}
    </div> },
    { id: 'visual', title: 'Visual design decisions', body: <div className="decisions">
      {p.decisions.map((d, i) => <div className="decision" key={d.title}><span className="decision-num">0{i + 1}</span><div><h3>{d.title}</h3><p>{d.description}</p></div></div>)}
    </div> },
    { id: 'solution', title: 'Final solution', body: solution },
    { id: 'impact', title: 'Impact & learnings', body: <>
      {p.impact?.length ? <div className="impact-grid">{p.impact.map(x => <div className="card impact" key={x.label}><b>{x.value}</b><span>{x.label}</span>{x.note && <small>{x.note}</small>}</div>)}</div> : null}
      {p.verifiedLearning && <><h3>What I learned</h3><p>{p.verifiedLearning}</p></>}
      <h3>What I’d test next</h3>
      <p>{p.nextQuestion}</p>
    </> },
  ]
  return blocks.filter(Boolean) as Block[]
}

export default function CaseStudy({ project }: { project: Project }) {
  const [screen, setScreen] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [current, setCurrent] = useState('overview')
  const viewer = useRef<HTMLDialogElement>(null)
  const index = projects.indexOf(project)
  const prev = projects[(index + projects.length - 1) % projects.length]
  const next = projects[(index + 1) % projects.length]

  const solution = <>
    <div className="solution-head">
      <TabStrip id="project-ui" label="Interface screen" active={screen} labels={project.screens} onChange={setScreen} className="pill-tabs" />
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setExpanded(true); viewer.current?.showModal() }}><Maximize2 size={14} /> Expand</button>
    </div>
    <div id="project-ui-panel" role="tabpanel" aria-labelledby={'project-ui-tab-' + screen} tabIndex={0} className="solution-art">
      <ProductArt project={project} screen={screen} full />
    </div>
    <p className="note">Concept interface designed for this portfolio. All records are sample data.</p>
    <dialog ref={viewer} className="interface-dialog" aria-labelledby="viewer-heading" onClose={() => setExpanded(false)}
      onClick={e => { if (e.target === e.currentTarget) viewer.current?.close() }}>
      <div className="dialog-bar"><strong id="viewer-heading">{project.name} <span>/ {project.screens[screen]}</span></strong>
        <button type="button" className="icon-btn" aria-label="Close enlarged interface" onClick={() => viewer.current?.close()}><X size={18} /></button></div>
      {expanded && <div className="dialog-art" tabIndex={0} aria-label="Enlarged interface, scroll to inspect"
        ref={el => { if (el && project.id === 'practo-redesign') el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2 }}>
        <ProductArt project={project} screen={screen} full />
      </div>}
    </dialog>
  </>
  const blocks = buildBlocks(project, solution)

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id.replace('cs-', ''))
    }, { rootMargin: '-30% 0px -60% 0px' })
    document.querySelectorAll('.case-block').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [project])

  const jump = (id: string) => document.getElementById('cs-' + id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

  return <m.article className="case" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4, ease: [.22, .61, .36, 1] }}>
    <header className="case-hero">
      <div className="container">
        <a className="link-quiet back-link" href="#work"><ArrowLeft size={15} /> All projects</a>
        <p className="eyebrow">Case study {project.number} · {project.category}</p>
        <h1 tabIndex={-1} id="case-title" className="h1">{project.name}</h1>
        <p className="lead case-lead">{project.overview}</p>
        <div className="case-hero-art"><ProductArt project={project} full /></div>
      </div>
    </header>
    <div className="container case-layout">
      <nav className="case-toc" aria-label="Case study sections">
        <p className="eyebrow">On this page</p>
        <ol>{blocks.map(b => <li key={b.id}><a href={'#cs-' + b.id} aria-current={current === b.id ? 'true' : undefined}
          onClick={e => { e.preventDefault(); jump(b.id) }}>{b.title}</a></li>)}</ol>
        <a className="link-quiet toc-behance" href={projectBehanceUrl(project)} target="_blank" rel="noreferrer">View on Behance <ArrowUpRight size={14} /></a>
      </nav>
      <div className="case-content">
        {blocks.map((b, i) => <section key={b.id} id={'cs-' + b.id} className="case-block" aria-labelledby={'h-' + b.id}>
          <Reveal>
            <p className="case-index">{String(i + 1).padStart(2, '0')}</p>
            <h2 id={'h-' + b.id} className="h3 case-block-title">{b.title}</h2>
            <div className="prose">{b.body}</div>
          </Reveal>
        </section>)}
      </div>
    </div>
    <nav className="container case-pager" aria-label="More projects">
      <a href={caseStudyHref(prev)} className="card pager-card"><span><ArrowLeft size={15} /> Previous</span><strong>{prev.name}</strong></a>
      <a href={caseStudyHref(next)} className="card pager-card pager-next"><span>Next <ArrowRight size={15} /></span><strong>{next.name}</strong></a>
    </nav>
  </m.article>
}
