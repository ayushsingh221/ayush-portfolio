import { Clapperboard, Code2, Compass, Dribbble, Sparkles } from 'lucide-react'
import { Reveal } from './ui/Reveal'
import { ScrambleText } from './ui/ScrambleText'
import { profile } from '../data/profile'

const principles = [
  { icon: Code2, name: 'A foundation in code', copy: 'My B.Tech in Computer Science taught me to follow a system from input to output. I bring that habit to design by mapping the people, decisions, and dependencies behind a screen.' },
  { icon: Compass, name: 'Designing for people', copy: 'I start with how someone does the work today. A conversation, a rough flow, and a prototype help me find the moments where the interface asks too much of them.' },
  { icon: Sparkles, name: 'Exploring AI in products', copy: 'I’m interested in AI that helps people make sense of information. I design for an inspectable suggestion, a clear next step, and room for human judgment.' },
]

const offClock = [
  { icon: Dribbble, tag: 'On the court', name: 'I play basketball.', copy: 'Basketball taught me to read the whole floor before making a pass. I read a workflow the same way before I draw a single screen.' },
  { icon: Clapperboard, tag: 'At the movies', name: 'I love watching films.', copy: 'A good film shows a lot with very little and never loses its audience. I try to make an interface do the same.' },
]

const process = [
  ['Discover', 'Understand the work around the screen.', 'I map the people involved, the task they are trying to finish, and the decisions that slow them down.'],
  ['Research', 'Listen before drawing the solution.', 'I plan interviews and task observations around a concrete question, then separate what people say from what I see them do.'],
  ['Define', 'Give the problem a clear boundary.', 'I turn the evidence into a focused problem statement, a primary user, and criteria a proposed design will need to meet.'],
  ['Ideate', 'Explore more than one path.', 'I sketch alternative flows and compare their trade-offs before committing to a structure.'],
  ['Design', 'Make the details work together.', 'I move from wireframes to interactive prototypes, using reusable components and designing for empty, loading, and error states.'],
  ['Validate', 'Watch the design in use.', 'I give people a realistic task, observe where they hesitate, and revisit the design with what I learn.'],
]

export function About() {
  return <section id="about" className="section section-alt" data-nav-section aria-labelledby="about-title">
    <div className="container">
      <div className="about-intro">
        <Reveal>
          <p className="mono-label section-label"><ScrambleText text="(02) — ABOUT" /></p>
          <h2 id="about-title" className="h2">Curiosity drives my <em>design process.</em></h2>
        </Reveal>
        <Reveal delay={.08} className="about-copy">
          <p className="lead">I’m a Computer Science graduate drawn to the human side of technology. I design thoughtful digital experiences that turn complex problems into simple, intuitive products.</p>
          <dl className="about-facts">
            <div><dt>Based in</dt><dd>{profile.location}</dd></div>
            <div><dt>Education</dt><dd>{profile.education}</dd></div>
            <div><dt>Experience</dt><dd>{profile.experience} in product design</dd></div>
          </dl>
        </Reveal>
      </div>


      <h3 className="subsection-title"><span className="mono-label">[ OFF THE CLOCK ]</span><span>On the court <em>&amp;</em> at the movies</span></h3>
      <ul className="off-clock">
        {offClock.map(({ icon: Icon, tag, name, copy }, i) => <Reveal as="li" key={name} delay={i * .08} className={'off-card off-card-' + (i ? 'film' : 'court')}>
          <span className="off-tag"><Icon size={16} aria-hidden="true" />{tag}</span>
          <h4>{name}</h4>
          <p>{copy}</p>
        </Reveal>)}
      </ul>

      <h3 className="subsection-title"><span className="mono-label">[ PHILOSOPHY ]</span>My design philosophy</h3>
      <ul className="principles">
        {principles.map(({ icon: Icon, name, copy }, i) => <Reveal as="li" key={name} delay={i * .07} className="card principle">
          <div className="principle-top"><span className="icon-badge" aria-hidden="true"><Icon size={18} /></span><span className="principle-num" aria-hidden="true">00{i + 1}</span></div>
          <h4>{name}</h4>
          <p>{copy}</p>
        </Reveal>)}
      </ul>

      <h3 className="subsection-title" id="process"><span className="mono-label">[ PROCESS ]</span>How I approach problems</h3>
      <ol className="process">
        {process.map(([step, title, copy], i) => <Reveal as="li" key={step} delay={(i % 3) * .07} className="process-step">
          <span className="process-num">0{i + 1}</span>
          <p className="process-name">{step}</p>
          <h4>{title}</h4>
          <p>{copy}</p>
        </Reveal>)}
      </ol>
    </div>
  </section>
}
