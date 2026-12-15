import { Activity, Aperture, ArrowRight, Bell, ChevronDown, ChevronRight, CircleCheck, Clock, File, FileText, Folder, HeartPulse, Layers3, LayoutDashboard, ListChecks, MapPin, Menu, Plus, Search, Settings, ShieldCheck, SlidersHorizontal, Sparkles, TrainFront, Users, Video, Wallet } from 'lucide-react'
import type { Project, ProjectId } from '../data/projects'
import type { LucideIcon } from 'lucide-react'
import './product-art.css'

const brandIcons: Record<ProjectId, LucideIcon> = {
  'closepilot-ai': Layers3, recruitai: Aperture, 'practo-redesign': HeartPulse, 'irctc-redesign': TrainFront,
}

type Data = {
  sub: string; title: string; tabs: string[]; icons: LucideIcon[]
  metrics: [string, string][]; chart: string; table: string
  rows: [string, string, string][]; detail: string
}
const screens: Record<Exclude<ProjectId, 'practo-redesign' | 'irctc-redesign'>, Data> = {
  'closepilot-ai': {
    sub: 'Finance workspace', title: 'Close overview', tabs: ['Overview','Exceptions','Transactions','Documents','Team'],
    icons: [LayoutDashboard, ListChecks, Wallet, FileText, Users],
    metrics: [['Open exceptions','12'],['In review','08'],['Ready to close','24']],
    chart: 'Exception activity', table: 'Priority queue',
    rows: [['Missing invoice','Accounts payable','High'],['Duplicate transaction','Reconciliation','Review'],['Document request','General ledger','Open']],
    detail:'Exception workspace',
  },
  recruitai: {
    sub: 'Hiring workspace', title: 'Hiring overview', tabs: ['Overview','Candidates','Screenings','Positions','Team'],
    icons: [LayoutDashboard, Users, Video, Folder, Users],
    metrics: [['Open positions','08'],['In screening','16'],['Interviews','06']],
    chart: 'Recruitment pipeline', table: 'Candidate shortlist',
    rows: [['Candidate A','Product Design','Screening'],['Candidate B','Engineering','Shortlist'],['Candidate C','Product Design','Review']],
    detail:'Candidate review',
  },
}

function Chart({ kind }: { kind: ProjectId }) {
  if (kind === 'recruitai') return <div className="pipeline-chart">{[['Applied','32'],['Shortlist','24'],['Screening','16'],['Interview','06']].map(([name,num],i) =>
    <div key={name}><span>{name}</span><i style={{ width: (64-i*14)+'%' }} /><b>{num}</b></div>)}</div>
  return <svg className="line-chart" viewBox="0 0 340 76" preserveAspectRatio="none">
    {[12,32,52,72].map(y=><path key={y} d={'M0 '+y+'H340'} stroke="#eeedf3" strokeWidth="1" />)}
    <path d="M0 62C18 63 21 43 40 47S65 64 83 44S102 26 122 32S153 57 173 36S199 8 218 24S244 46 265 23S294 28 311 15S327 16 340 5V76H0Z" fill="#efeafa" />
    <path d="M0 62C18 63 21 43 40 47S65 64 83 44S102 26 122 32S153 57 173 36S199 8 218 24S244 46 265 23S294 28 311 15S327 16 340 5" fill="none" stroke="#8663d2" strokeWidth="2.7" />
  </svg>
}
function Detail({ kind }: { kind: ProjectId }) {
  if (kind === 'closepilot-ai') return <div className="detail-layout">
    <div className="ui-panel"><strong>Missing invoice</strong><small>EXC-012 · Accounts payable</small>
      <div className="doc-preview"><FileText /><b>Transaction reference</b><span>AP-1048</span><hr/><span>Ledger entry</span><i/><i/></div>
    </div><div className="ui-panel"><strong><Sparkles/> AI explanation</strong><p>A payment record has no matching invoice in the document register.</p>
      <div className="ui-evidence"><File/> Source · Ledger entry 1048</div><strong>Suggested next step</strong><p>Request the invoice from the document owner.</p><b className="ui-action">Assign review <ArrowRight/></b></div>
  </div>
  if (kind === 'recruitai') return <div className="detail-layout">
    <div className="ui-panel"><div className="initials large">A</div><strong>Candidate A</strong><small>Product Design · Screening</small><div className="ui-evidence"><FileText/>Resume attached</div>
      <div className="video-frame"><Video/><i/><span>Screening transcript</span></div></div>
    <div className="ui-panel"><strong><Sparkles/> Screening notes</strong><p>Review the example of a design handoff in the candidate’s recorded response.</p><div className="ui-evidence"><Clock/> Transcript · 01:12</div><strong>Team review</strong><p>Hiring manager review is pending.</p><b className="ui-action">Assign reviewer <ArrowRight/></b></div>
  </div>
  return <div className="detail-layout"><div className="ui-panel"><strong>Cross-site budget</strong>{['North site','West site','South site'].map((s,i)=><div className="site-progress" key={s}><span>{s}</span><i style={{width:(72-i*12)+'%'}} /></div>)}</div>
    <div className="ui-panel"><strong><Bell/> Alerts &amp; approvals</strong><div className="ui-evidence">West site · Schedule delay</div><p>Foundation work is awaiting revised approval.</p><div className="ui-evidence">North site · Procurement</div><p>Review the steel purchase request.</p><b className="ui-action">Review approval <ArrowRight/></b></div></div>
}

function DesktopUI({ project, screen }: { project: Project; screen: number }) {
  if (project.id === 'practo-redesign' || project.id === 'irctc-redesign') return null
  const d = screens[project.id]
  const Mark = brandIcons[project.id]
  return <div className="desktop-ui">
    <aside className="mock-sidebar">
      <div className="mock-logo"><Mark/>{project.brand}</div>
      <div className="mock-team"><b>{project.brand.slice(0,1)}</b><span>{d.sub}</span><ChevronDown/></div>
      <small>WORKSPACE</small>
      {d.tabs.map((item,i)=>{const Icon = d.icons[i]; return <div className={'mock-nav'+(i === (screen ? 1 : 0) ? ' chosen' : '')} key={item}><Icon/>{item}</div>})}
      <div className="mock-nav mock-settings"><Settings/>Settings</div>
    </aside>
    <div className="mock-body">
      <div className="mock-toolbar"><span>Workspace <ChevronRight/> {screen ? d.detail : 'Overview'}</span><span><Search/><Bell/><i>AS</i></span></div>
      <div className="mock-content">
        <div className="mock-title"><div><small>{d.sub}</small><strong>{screen ? d.detail : d.title}</strong></div><span className="sample-tag">Sample data</span></div>
        {screen === 0 ? <>
          <div className="ui-metrics">{d.metrics.map(([title,num],i)=><div key={title}><small>{title}</small><b>{num}</b><span>{i === 0 ? <Activity/> : i === 1 ? <Clock/> : <CircleCheck/>}</span></div>)}</div>
          <div className="ui-panel ui-chart"><strong>{d.chart}<span className="chart-legend"><i/> {project.id === 'closepilot-ai' ? 'Exceptions' : 'Current'}</span></strong><Chart kind={project.id}/></div>
          <div className="ui-panel ui-table"><strong>{d.table}<SlidersHorizontal/></strong>{d.rows.map(([name,team,status],i)=><div key={name}>
            <span>{project.id === 'recruitai' ? <b className="initials">{String.fromCharCode(65+i)}</b> : <FileText/>}{name}</span><small>{team}</small><em>{status}</em></div>)}</div>
        </> : <Detail kind={project.id}/>}
      </div>
    </div>
  </div>
}

function Phone({ booking }: { booking: boolean }) {
  return <div className={'phone '+(booking ? 'booking-phone' : '')}>
    <div className="phone-status">9:41<span>••• ▰</span></div>
    <div className="phone-header"><b>practo<span>•</span></b><Menu/></div>
    {booking ? <>
      <small>APPOINTMENTS</small><h4>Book a visit</h4><p>General medicine · Clinic visit</p>
      <div className="phone-card"><i><HeartPulse/></i><div><b>General physician</b><small>City Health Clinic</small></div></div>
      <h5>Choose a day</h5><div className="days"><i>MON<b>08</b></i><i>TUE<b>09</b></i><i>WED<b>10</b></i></div>
      <h5>Available times</h5><div className="slots"><span>09:30 AM</span><span>11:00 AM</span></div>
      <div className="phone-cta">Review booking <ArrowRight/></div>
    </> : <>
      <small>FIND CARE</small><h4>Care near you.</h4><p><MapPin/> Your location</p>
      <div className="phone-search"><Search/> Search specialty or clinic</div>
      <h5>Specialties</h5><div className="specialties"><i><HeartPulse/></i><i><Plus/></i><i><ShieldCheck/></i></div>
      <h5>Available today</h5><div className="phone-card"><i><HeartPulse/></i><div><b>General physician</b><small>City Health Clinic</small></div></div>
      <div className="phone-cta">See appointment times <ChevronRight/></div>
    </>}
    <span className="phone-home"/>
  </div>
}

function RailPhone({ status }: { status: boolean }) {
  return <div className={'phone rail-phone '+(status ? 'booking-phone' : '')}>
    <div className="phone-status">9:41<span>••• ▰</span></div>
    {status ? <>
      <small>CHOOSE SEATS</small><h4>Pick a berth for Priya</h4><p>16209 · Sleeper · Coach S3</p>
      <div className="rail-who"><span className="r">R</span><span className="p on">P</span><span className="k">K</span></div>
      <div className="rail-coach"><i className="tk">19</i><i className="tk">22</i><i className="side">24</i><i>18</i><i>21</i><i className="tk">23</i><i className="sg">17</i><i className="pk">20</i></div>
      <div className="phone-cta">Continue to review <ChevronRight/></div>
    </> : <>
      <div className="rail-route"><div><small>From</small><b>AII</b><span>Ajmer Jn</span></div><div><small>To</small><b>SBC</b><span>KSR Bengaluru</span></div></div>
      <div className="rail-train"><div><b>Ajmer Mysuru Exp</b><small>06:15 → 20:35 <em>+1 day</em></small></div><span className="av ok">SL · Available</span></div>
      <div className="rail-train"><div><b>Garib Nawaz Exp</b><small>06:15 → 02:30 <em>+2 days</em></small></div><span className="av wl">3A · All classes</span></div>
      <div className="phone-cta">Continue with Sleeper <ChevronRight/></div>
    </>}
    <span className="phone-home"/>
  </div>
}

export function ProductArt({ project, full = false, screen = 0 }: { project: Project; full?: boolean; screen?: number }) {
  const Brand = brandIcons[project.id]
  return <div className={'product-art art-'+project.id+(full ? ' full-art' : ' cover-art')} role="img"
    aria-label={project.name+' — illustrative '+project.screens[screen]+' interface with sample data'}>
    <div className="art-print" aria-hidden="true">
      <div className="product-brand"><Brand strokeWidth={2.3} /><span>{project.brand}</span>{project.id==='closepilot-ai' && <b>AI</b>}</div>
      <div className="art-outline outline-a"/><div className="art-outline outline-b"/>
      {project.id === 'irctc-redesign' ? <div className={'phone-group'+(full ? ' phone-focus' : '')}>
        <RailPhone status={full && screen===1}/>{!full && <RailPhone status/>}
      </div> : project.id === 'practo-redesign' ? <div className={'phone-group'+(full ? ' phone-focus' : '')}>
        <Phone booking={full && screen===1}/>{!full && <Phone booking/>}
      </div> : <div className="ui-plane"><DesktopUI project={project} screen={screen}/></div>}
    </div>
  </div>
}
