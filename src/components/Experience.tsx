import { Download } from 'lucide-react'
import { Reveal } from './ui/Reveal'
import { SectionHeading } from './ui/SectionHeading'
import { profile } from '../data/profile'

type Row = { label: string; title: string; org: string; dates: string; description?: string }

/** Numbered, ruled index of experience and education. */
export function Experience() {
  const rows: Row[] = [
    ...profile.roles.map(r => ({ label: 'Experience', title: r.title, org: r.organization, dates: r.dates, description: r.description })),
    { label: 'Education', title: profile.education, org: profile.college, dates: 'Class of ' + profile.graduation },
  ]
  return <section id="experience" className="section section-alt" data-nav-section aria-labelledby="experience-title">
    <div className="container">
      <SectionHeading id="experience-title" index="04" eyebrow="Experience · The season so far" title={<>Experience <em>&amp;</em> education</>}
        intro={`${profile.experience} of product design experience, built on a ${profile.education}.`}
        aside={<a className="btn btn-secondary" href={profile.resume} target="_blank" rel="noreferrer">View résumé <Download size={16} /></a>} />
      <ol className="index-list">
        {rows.map((row, i) => <Reveal as="li" key={row.title + row.dates} delay={i * .06} className="index-row">
          <span className="index-num">{String(i + 1).padStart(3, '0')}</span>
          <span className="index-label">{row.label}</span>
          <div className="index-main">
            <h3>{row.title}</h3>
            <p>{row.org}</p>
            {row.description && <p className="index-desc">{row.description}</p>}
          </div>
          <span className="index-date">{row.dates}</span>
        </Reveal>)}
      </ol>
    </div>
  </section>
}
