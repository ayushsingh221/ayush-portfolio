import { ArrowUpRight } from 'lucide-react'
import { caseStudyHref, projects } from '../data/projects'
import type { Project } from '../data/projects'
import { ProductArt } from './ProductArt'
import { Reveal } from './ui/Reveal'
import { SectionHeading } from './ui/SectionHeading'

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const soon = project.comingSoon
  const Card = soon ? 'div' : 'a'
  return <Reveal as="article" className={'project-card' + (soon ? ' is-soon' : '')} delay={(index % 2) * .08}>
    <Card {...(soon ? {} : { href: caseStudyHref(project) })} className="project-card-link" aria-labelledby={'project-' + project.id}>
      <div className="project-thumb"><ProductArt project={project} /><span className="project-jersey" aria-hidden="true">{project.number}</span><span className="project-view" aria-hidden="true">{soon ? 'Case study coming soon' : 'View case study'}</span></div>
      <div className="project-body">
        <p className="project-meta"><span>[ {project.number} ]</span><i aria-hidden="true">/</i>{project.category}</p>
        <div className="project-title-row">
          <h3 id={'project-' + project.id} className="project-title">{project.name}</h3>
          {soon ? <span className="project-soon">Coming soon</span> : <span className="project-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>}
        </div>
        <p className="project-summary">{project.overview}</p>
        <ul className="project-tags" aria-label="Tags">
          {[project.role, ...project.tags].filter((t): t is string => Boolean(t)).map(t => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </Card>
  </Reveal>
}

export function Work() {
  return <section id="work" className="section" data-nav-section aria-labelledby="work-title">
    <div className="container">
      <SectionHeading id="work-title" index="01" eyebrow="Selected work · Now showing" title={<>Now <em>showing</em></>}
        intro="Products where the job was making something complex feel manageable — in finance, hiring, healthcare and travel." />
      <div className="project-grid">{projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}</div>
    </div>
  </section>
}
