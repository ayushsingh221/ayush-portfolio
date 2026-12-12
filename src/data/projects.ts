import { profile } from './profile'

export type ProjectId = 'closepilot-ai' | 'recruitai' | 'mechatech' | 'practo-redesign'
export type Project = {
  id: ProjectId
  behanceUrl?: string
  /** A standalone case-study page (served from /public). When set, cards link here instead of the built-in template. */
  caseStudyUrl?: string
  prototypeUrl?: string
  figmaUrl?: string
  number: string
  name: string
  brand: string
  category: string
  tags: string[]
  overview: string
  problem: string
  users: string[]
  painPoints: string[]
  researchQuestion: string
  strategy: string
  flow: string[]
  decisions: { title: string; description: string }[]
  screens: string[]
  nextQuestion: string
  // Replace null with verified source material when it is available.
  researchEvidence: string | null
  verifiedLearning: string | null

  // ── Optional case-study content ────────────────────────────────────────────
  // Each block below renders on the case-study page only when it is filled in.
  // Add real material only; nothing here is shown as a placeholder.
  /** Your role on the project, e.g. "Lead product designer". Shown on cards and the case-study header. */
  role?: string
  /** e.g. "Concept project", "Client work", "Independent redesign". */
  projectType?: string
  timeline?: string
  personas?: { name: string; summary: string; goals: string[]; frustrations: string[] }[]
  empathyMap?: { says: string[]; thinks: string[]; does: string[]; feels: string[] }
  journey?: { stage: string; action: string; feeling: string; opportunity: string }[]
  /** Top-level areas of the product and what sits under each. */
  informationArchitecture?: { area: string; children: string[] }[]
  /** Measured outcomes only, e.g. { label: 'Task time', value: '−32%' }. */
  impact?: { label: string; value: string; note?: string }[]
}

export const projects: Project[] = [
  {
    id: 'closepilot-ai', number: '01', name: 'ClosePilot AI', brand: 'ClosePilot',
    category: 'AI-powered finance operations SaaS', tags: ['Finance SaaS', 'AI workflows'],
    overview: 'An AI-powered platform that helps finance teams identify, prioritize, and resolve month-end closing issues.',
    problem: 'A missing invoice can hold up a close. When exceptions sit in different queues, the team has to work out what is blocking the books, who owns it, and what evidence will clear it.',
    users: ['Finance operations teams', 'Accountants', 'Close managers'],
    painPoints: ['Missing invoices and supporting documents', 'Duplicate transactions and reconciliation mismatches', 'Unclear priorities across open exceptions'],
    researchQuestion: 'Which signals help an accountant decide what to investigate first during a close?',
    strategy: 'Bring exceptions into one review queue. Pair each suggested priority with its source evidence and keep a person in control of the resolution.',
    flow: ['Review close', 'Prioritize issue', 'Inspect evidence', 'Resolve or assign'],
    decisions: [
      { title: 'Give every issue a next step', description: 'The queue pairs exception type with priority and ownership so a reviewer can choose an action from one row.' },
      { title: 'Put evidence beside the explanation', description: 'A source reference sits next to the AI suggestion. The reviewer can inspect the discrepancy before recording a resolution.' },
    ],
    screens: ['Close overview', 'Issue resolution'],
    nextQuestion: 'Can a first-time reviewer trace a priority recommendation back to the transaction that triggered it?',
    researchEvidence: null, verifiedLearning: null,
  },
  {
    id: 'recruitai', number: '02', name: 'RecruitAI', brand: 'RecruitAI',
    category: 'AI-powered HR platform', tags: ['HR technology', 'AI screening'],
    overview: 'An intelligent hiring platform for resume shortlisting, AI-assisted video screening, and recruitment team management.',
    problem: 'Moving from a shortlist to an interview involves resumes, screening material, and team feedback. A recruiter needs to see which step is ready and which decision still needs a person.',
    users: ['Recruiters', 'HR teams', 'Hiring managers'],
    painPoints: ['Shortlist context spread across documents', 'Screening notes separated from the candidate profile', 'Unclear handoffs between interviewers'],
    researchQuestion: 'What context does a hiring manager need from a recruiter before reviewing a shortlisted candidate?',
    strategy: 'Connect each candidate to a visible hiring stage, their source material, and a named review task. Keep suggested summaries open to human review.',
    flow: ['Open pipeline', 'Review shortlist', 'Inspect screening', 'Assign next step'],
    decisions: [
      { title: 'Make the handoff visible', description: 'Stage, reviewer, and review status share one row. A team member can see which decision is outstanding.' },
      { title: 'Keep source material within reach', description: 'The profile groups resume evidence and video transcript excerpts with an editable review note.' },
    ],
    screens: ['Hiring pipeline', 'Candidate review'],
    nextQuestion: 'Can two reviewers use the same evidence and see where their assessments differ?',
    researchEvidence: null, verifiedLearning: null,
  },
  {
    id: 'mechatech', number: '03', name: 'Mechatech Smart Dashboard', brand: 'Mechatech',
    category: 'Enterprise SaaS dashboard', tags: ['Enterprise SaaS', 'Operations'],
    overview: 'A construction management dashboard for monitoring project progress, budgets, attendance, approvals, and delays.',
    problem: 'A site administrator needs to handle daily exceptions. A super admin needs to understand exposure across sites without losing the detail behind a budget or schedule alert.',
    users: ['Site administrators', 'Super admins', 'Project managers'],
    painPoints: ['Budget and schedule exceptions are hard to compare', 'Attendance and approval requests compete for attention', 'Portfolio totals can hide site-specific delays'],
    researchQuestion: 'Which alerts belong at the site level, and which require a cross-project decision?',
    strategy: 'Keep a shared visual language across two levels of detail. Surface action queues at the site level and comparable budget and progress signals at the portfolio level.',
    flow: ['Scan portfolio', 'Select a site', 'Inspect variance', 'Review approval'],
    decisions: [
      { title: 'Match the view to the decision', description: 'The admin view centers on a single site. The super admin view groups the same signals across projects.' },
      { title: 'Make exceptions explicit', description: 'Each alert identifies the affected workstream, its status, and the approval that follows.' },
    ],
    screens: ['Admin dashboard', 'Super admin'],
    nextQuestion: 'Can an administrator follow a budget variance from the overview to its pending approval?',
    researchEvidence: null, verifiedLearning: null,
  },
  {
    id: 'practo-redesign', number: '04', name: 'Practo Redesign', brand: 'Practo',
    category: 'Healthcare product design', tags: ['Healthcare', 'Mobile UX'],
    overview: 'An independent UX redesign exploration focused on healthcare discovery and appointment booking.',
    problem: 'Choosing care and finding a suitable appointment are linked decisions. Patients need to compare specialty, location, and availability before committing to a visit.',
    users: ['Patients seeking care', 'People booking for family'],
    painPoints: ['Availability appears late in discovery', 'Important consultation details are spread across screens', 'It can be difficult to review the time and location together'],
    researchQuestion: 'Which details do patients need to compare before selecting an available appointment?',
    strategy: 'Bring the earliest slot into discovery and carry the selected clinician, location, and time into one concise booking review.',
    flow: ['Find a specialty', 'Compare options', 'Choose a slot', 'Review booking'],
    decisions: [
      { title: 'Show availability at discovery', description: 'Each result pairs the specialty and clinic with an available time so the next step is visible.' },
      { title: 'Repeat the booking essentials', description: 'The review screen keeps the appointment time and place beside the confirmation action.' },
    ],
    screens: ['Care discovery', 'Appointment booking'],
    nextQuestion: 'Can a patient check the clinic and change a time slot before confirming the appointment?',
    researchEvidence: null, verifiedLearning: null,
    projectType: 'Self-initiated concept',
    role: 'Product designer',
    caseStudyUrl: '/case-studies/practo-redesign/',
    prototypeUrl: '/case-studies/practo-redesign/proto.html',
    figmaUrl: 'https://www.figma.com/design/73F68uO4EAZusbe2KMd8fz/Practo-redesign--login-and-sign-up--low-fi-?node-id=0-1',
  },
]

export const getProject = (id: string) => projects.find(project => project.id === id)
export const projectBehanceUrl = (project: Project) => project.behanceUrl ?? profile.behance
export const caseStudyHref = (project: Project) => project.caseStudyUrl ?? '#/work/' + project.id
