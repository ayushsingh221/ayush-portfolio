import { BrainCircuit, Component, Compass, Layers3, MousePointerClick, Palette, Search, Users } from 'lucide-react'
import { Reveal } from './ui/Reveal'
import { SectionHeading } from './ui/SectionHeading'

// Grouped from the skills, process and project work already described on this site.
const expertise = [
  { icon: Compass, name: 'Product Strategy', copy: 'Framing the problem, the primary user and the criteria a design needs to meet.', items: ['UX strategy', 'Problem definition', 'Success criteria'] },
  { icon: Search, name: 'UX Research', copy: 'Interviews and task observation planned around a concrete question.', items: ['User research', 'Usability testing', 'Affinity mapping'] },
  { icon: MousePointerClick, name: 'Interaction Design', copy: 'Flows that make the next step obvious, compared before committing.', items: ['User flows', 'Information architecture', 'Alternative flows'] },
  { icon: Palette, name: 'UI Design', copy: 'Clear hierarchy for dense, data-heavy screens — including empty, loading and error states.', items: ['Visual design', 'Dashboards', 'Mobile UI'] },
  { icon: Component, name: 'Design Systems', copy: 'Reusable components that keep complex products consistent.', items: ['Design systems', 'Reusable components', 'Shared visual language'] },
  { icon: Layers3, name: 'Prototyping', copy: 'From rough wireframes to interactive prototypes people can actually try.', items: ['Wireframing', 'Interactive prototypes', 'Figma & FigJam'] },
  { icon: BrainCircuit, name: 'AI Product Design', copy: 'AI that helps people make sense of information, paired with its source evidence.', items: ['AI product workflows', 'AI-assisted review', 'AI-powered design tools'] },
  { icon: Users, name: 'Human-AI Interaction', copy: 'Inspectable suggestions, a clear next step and room for human judgment.', items: ['Explainable suggestions', 'Human-in-the-loop review', 'Trust & control'] },
]

const tools = ['Figma', 'FigJam', 'Adobe Creative Suite', 'VS Code', 'Git & GitHub', 'ChatGPT', 'Claude & Claude Code', 'OpenAI Codex', 'HTML', 'CSS', 'JavaScript', 'Python']

export function Skills() {
  return <section id="skills" className="section" data-nav-section aria-labelledby="skills-title">
    <div className="container">
      <SectionHeading id="skills-title" index="03" eyebrow="Skills & expertise · Stat sheet" title={<>What I bring <em>to the court</em></>}
        intro="Product thinking and craft, with a particular interest in how people and AI work together." />
      <ul className="expertise-grid">
        {expertise.map(({ icon: Icon, name, copy, items }, i) => <Reveal as="li" key={name} delay={(i % 4) * .06} className="card expertise">
          <span className="icon-badge" aria-hidden="true"><Icon size={18} /></span>
          <h3>{name}</h3>
          <p>{copy}</p>
          <ul className="mini-list">{items.map(item => <li key={item}>{item}</li>)}</ul>
        </Reveal>)}
      </ul>
      <Reveal className="tools-row">
        <h3 className="tools-label">[ MY TOOLKIT ]</h3>
        <ul className="tag-list">{tools.map(t => <li key={t} className="tag">{t}</li>)}</ul>
      </Reveal>
    </div>
  </section>
}
