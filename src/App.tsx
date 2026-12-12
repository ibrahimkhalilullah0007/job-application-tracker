import { useEffect, useMemo, useState } from 'react'

type Stage = 'Saved' | 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Closed'
type WorkType = 'Remote' | 'Hybrid' | 'On site'

interface Application {
  id: number
  company: string
  role: string
  stage: Stage
  appliedDate: string
  nextStep: string
  nextDate: string
  location: string
  workType: WorkType
  source: string
  note: string
}

const STAGES: Stage[] = ['Saved', 'Applied', 'Screening', 'Interview', 'Offer', 'Closed']
const WORK_TYPES: WorkType[] = ['Remote', 'Hybrid', 'On site']
const STORAGE_KEY = 'jobApplicationTrackerV1'

function dateOffset(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const SAMPLE_APPLICATIONS: Application[] = [
  { id: 1, company: 'Sample Company Alpha', role: 'Full Stack Developer', stage: 'Interview', appliedDate: dateOffset(-18), nextStep: 'Prepare project walkthrough', nextDate: dateOffset(2), location: 'Remote worldwide', workType: 'Remote', source: 'Sample job board', note: 'Sample record. Lead with React, Node.js and clear project proof.' },
  { id: 2, company: 'Sample Company Beta', role: 'Frontend Developer', stage: 'Screening', appliedDate: dateOffset(-12), nextStep: 'Reply to recruiter questions', nextDate: dateOffset(1), location: 'Remote', workType: 'Remote', source: 'Sample referral', note: 'Sample record. Highlight responsive design and TypeScript.' },
  { id: 3, company: 'Sample Company Gamma', role: 'Software Engineer', stage: 'Applied', appliedDate: dateOffset(-6), nextStep: 'Wait for first reply', nextDate: dateOffset(5), location: 'Dhaka', workType: 'Hybrid', source: 'Sample company site', note: 'Sample record. Follow up politely if the week passes quietly.' },
  { id: 4, company: 'Sample Company Delta', role: 'React Developer', stage: 'Applied', appliedDate: dateOffset(-4), nextStep: 'Check application status', nextDate: dateOffset(6), location: 'Remote', workType: 'Remote', source: 'Sample job board', note: 'Sample record. Portfolio link is ready to share on request.' },
  { id: 5, company: 'Sample Company Epsilon', role: 'Node.js Developer', stage: 'Saved', appliedDate: '', nextStep: 'Tailor the cover note', nextDate: dateOffset(3), location: 'Remote', workType: 'Remote', source: 'Sample saved search', note: 'Sample record. Match the note to the API work in the posting.' },
  { id: 6, company: 'Sample Company Zeta', role: 'Web Developer', stage: 'Saved', appliedDate: '', nextStep: 'Review the role requirements', nextDate: dateOffset(4), location: 'Cumilla', workType: 'On site', source: 'Sample saved search', note: 'Sample record. Confirm the commute and salary range first.' },
  { id: 7, company: 'Sample Company Eta', role: 'Full Stack Engineer', stage: 'Offer', appliedDate: dateOffset(-32), nextStep: 'Review the written offer', nextDate: dateOffset(2), location: 'Remote worldwide', workType: 'Remote', source: 'Sample referral', note: 'Sample record. Compare pay, hours, leave and growth in writing.' },
  { id: 8, company: 'Sample Company Theta', role: 'JavaScript Developer', stage: 'Closed', appliedDate: dateOffset(-40), nextStep: 'No further action', nextDate: '', location: 'Remote', workType: 'Remote', source: 'Sample job board', note: 'Sample record. Closed with thanks and a short learning note.' },
  { id: 9, company: 'Sample Company Iota', role: 'Product Engineer', stage: 'Interview', appliedDate: dateOffset(-21), nextStep: 'Practise system design basics', nextDate: dateOffset(4), location: 'Remote', workType: 'Remote', source: 'Sample company site', note: 'Sample record. Prepare one story about shipping under a deadline.' },
  { id: 10, company: 'Sample Company Kappa', role: 'Software Developer', stage: 'Screening', appliedDate: dateOffset(-9), nextStep: 'Send portfolio links', nextDate: dateOffset(1), location: 'Chattogram', workType: 'Hybrid', source: 'Sample job board', note: 'Sample record. Send live demos first, then the code links.' },
]

function loadApplications(): Application[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SAMPLE_APPLICATIONS
    const parsed = JSON.parse(raw) as Application[]
    return Array.isArray(parsed) ? parsed : SAMPLE_APPLICATIONS
  } catch {
    return SAMPLE_APPLICATIONS
  }
}

function formatDate(value: string): string {
  if (!value) return 'Not set'
  const date = new Date(value + 'T00:00:00')
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function stageClass(stage: Stage): string {
  return stage.toLowerCase().replace(' ', '')
}

const emptyForm = {
  company: '',
  role: '',
  stage: 'Saved' as Stage,
  appliedDate: '',
  nextStep: '',
  nextDate: dateOffset(7),
  location: 'Remote',
  workType: 'Remote' as WorkType,
  source: 'Job board',
  note: '',
}

export default function App() {
  const [applications, setApplications] = useState<Application[]>(loadApplications)
  const [query, setQuery] = useState('')
  const [stageFilter, setStageFilter] = useState<'All stages' | Stage>('All stages')
  const [workFilter, setWorkFilter] = useState<'All work types' | WorkType>('All work types')
  const [sort, setSort] = useState<'next' | 'recent' | 'company'>('next')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
  }, [applications])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2800)
    return () => window.clearTimeout(timer)
  }, [notice])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    const filtered = applications.filter((item) => {
      const matchesQuery =
        !term ||
        item.company.toLowerCase().includes(term) ||
        item.role.toLowerCase().includes(term) ||
        item.location.toLowerCase().includes(term) ||
        item.nextStep.toLowerCase().includes(term) ||
        item.source.toLowerCase().includes(term)
      const matchesStage = stageFilter === 'All stages' || item.stage === stageFilter
      const matchesWork = workFilter === 'All work types' || item.workType === workFilter
      return matchesQuery && matchesStage && matchesWork
    })
    const sorted = [...filtered]
    if (sort === 'company') sorted.sort((a, b) => a.company.localeCompare(b.company))
    if (sort === 'recent') sorted.sort((a, b) => (b.appliedDate || '').localeCompare(a.appliedDate || ''))
    if (sort === 'next') {
      sorted.sort((a, b) => {
        if (!a.nextDate && !b.nextDate) return 0
        if (!a.nextDate) return 1
        if (!b.nextDate) return -1
        return a.nextDate.localeCompare(b.nextDate)
      })
    }
    return sorted
  }, [applications, query, stageFilter, workFilter, sort])

  const total = applications.length
  const appliedOrBeyond = applications.filter((item) => item.stage !== 'Saved').length
  const screeningOrBeyond = applications.filter((item) =>
    ['Screening', 'Interview', 'Offer'].includes(item.stage),
  ).length
  const interviewOrBeyond = applications.filter((item) => ['Interview', 'Offer'].includes(item.stage)).length
  const offers = applications.filter((item) => item.stage === 'Offer').length
  const active = applications.filter((item) => item.stage !== 'Closed' && item.stage !== 'Offer').length
  const today = dateOffset(0)
  const dueSoon = applications.filter(
    (item) => item.nextDate && item.nextDate <= dateOffset(3) && item.stage !== 'Closed',
  ).length

  function percent(part: number, whole: number): string {
    if (whole === 0) return '0%'
    return Math.round((part / whole) * 100) + '%'
  }

  function openAdd() {
    setEditingId(null)
    setForm({ ...emptyForm, nextDate: dateOffset(7) })
    setErrors({})
    setFormOpen(true)
  }

  function openEdit(item: Application) {
    setEditingId(item.id)
    setForm({
      company: item.company,
      role: item.role,
      stage: item.stage,
      appliedDate: item.appliedDate,
      nextStep: item.nextStep,
      nextDate: item.nextDate,
      location: item.location,
      workType: item.workType,
      source: item.source,
      note: item.note,
    })
    setErrors({})
    setFormOpen(true)
  }

  function saveApplication(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (form.company.trim().length < 2) nextErrors.company = 'Please enter the company name.'
    if (form.role.trim().length < 2) nextErrors.role = 'Please enter the role title.'
    if (form.stage !== 'Saved' && !form.appliedDate) {
      nextErrors.appliedDate = 'Please add the applied date for this stage, or choose Saved.'
    }
    if (form.appliedDate && form.appliedDate > today) {
      nextErrors.appliedDate = 'The applied date cannot be in the future.'
    }
    if (form.nextStep.trim().length < 3) nextErrors.nextStep = 'Please add the next step so nothing slips.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const cleaned = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      nextStep: form.nextStep.trim(),
      location: form.location.trim() || 'Remote',
      source: form.source.trim() || 'Job board',
      note: form.note.trim(),
    }
    if (editingId === null) {
      const nextId = applications.reduce((max, item) => Math.max(max, item.id), 0) + 1
      setApplications((current) => [{ id: nextId, ...cleaned }, ...current])
      setNotice('Application added for ' + cleaned.company + '.')
    } else {
      setApplications((current) =>
        current.map((item) => (item.id === editingId ? { ...item, ...cleaned } : item)),
      )
      setNotice('Application updated for ' + cleaned.company + '.')
    }
    setFormOpen(false)
  }

  function deleteApplication(item: Application) {
    setApplications((current) => current.filter((entry) => entry.id !== item.id))
    if (selectedId === item.id) setSelectedId(null)
    setNotice('Application deleted for ' + item.company + '.')
  }

  function advanceStage(item: Application) {
    const index = STAGES.indexOf(item.stage)
    if (index >= STAGES.length - 1) return
    const nextStage = STAGES[index + 1]
    setApplications((current) =>
      current.map((entry) =>
        entry.id === item.id
          ? {
              ...entry,
              stage: nextStage,
              appliedDate: entry.appliedDate || (nextStage === 'Applied' ? today : entry.appliedDate),
            }
          : entry,
      ),
    )
    setNotice(item.company + ' moved to ' + nextStage + '.')
  }

  function clearFilters() {
    setQuery('')
    setStageFilter('All stages')
    setWorkFilter('All work types')
  }

  function resetSample() {
    setApplications(SAMPLE_APPLICATIONS)
    clearFilters()
    setSelectedId(null)
    setNotice('Sample applications restored.')
  }

  const selected = applications.find((item) => item.id === selectedId) ?? null

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brandMark">J</span>
          <span>
            <strong>Job Application Tracker</strong>
            <small>Portfolio project by Ibrahim Khalil Ullah</small>
          </span>
        </div>
        <div className="topActions">
          <button className="ghostButton" onClick={resetSample}>Restore sample data</button>
          <button className="primaryButton" onClick={openAdd}>Add application</button>
        </div>
      </header>

      {notice && <div className="notice" role="status">{notice}</div>}

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">Sample job search pipeline</p>
            <h1>Every application, every next step, in one calm view.</h1>
            <p className="heroText">
              Track saved roles through screening, interviews and offers. Search by company or role,
              filter by stage and keep the next action dated. All companies on this page are sample companies.
            </p>
          </div>
          <div className="focusCard">
            <span>Needs attention soon</span>
            <strong>{dueSoon}</strong>
            <p>{dueSoon === 1 ? 'One next step is due within three days.' : 'Next steps due within three days.'}</p>
            <button className="lightButton" onClick={() => { setSort('next'); clearFilters() }}>
              Sort by next step date
            </button>
          </div>
        </section>

        <section className="stats" aria-label="Application statistics">
          <article><strong>{total}</strong><span>Total tracked</span><small>{active} still active</small></article>
          <article><strong>{appliedOrBeyond}</strong><span>Applied or beyond</span><small>{percent(appliedOrBeyond, total)} of tracked roles</small></article>
          <article><strong>{screeningOrBeyond}</strong><span>Reached screening</span><small>{percent(screeningOrBeyond, appliedOrBeyond)} of applications sent</small></article>
          <article><strong>{interviewOrBeyond}</strong><span>Reached interview</span><small>{percent(interviewOrBeyond, appliedOrBeyond)} of applications sent</small></article>
          <article className="offerStat"><strong>{offers}</strong><span>Offers</span><small>{percent(offers, interviewOrBeyond)} of interview stage roles</small></article>
        </section>

        <section className="pipeline" aria-label="Stage pipeline">
          <div className="pipelineHead">
            <h2>Pipeline by stage</h2>
            <p>Select a stage to filter the list. Select it again to clear the filter.</p>
          </div>
          <div className="stageRow">
            {STAGES.map((stage) => {
              const count = applications.filter((item) => item.stage === stage).length
              const width = total === 0 ? 0 : Math.max(6, Math.round((count / total) * 100))
              return (
                <button
                  key={stage}
                  className={stageFilter === stage ? 'stageCard active' : 'stageCard'}
                  onClick={() => setStageFilter(stageFilter === stage ? 'All stages' : stage)}
                >
                  <span className={'stagePill ' + stageClass(stage)}>{stage}</span>
                  <strong>{count}</strong>
                  <span className="stageBar"><span style={{ width: width + '%' }} /></span>
                  <small>{percent(count, total)} of all tracked roles</small>
                </button>
              )
            })}
          </div>
        </section>

        <section className="toolbar" aria-label="Application filters">
          <label className="searchBox">
            <span>Search applications</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company, role, place or next step" />
          </label>
          <label>
            <span>Stage</span>
            <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value as 'All stages' | Stage)}>
              <option>All stages</option>
              {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
            </select>
          </label>
          <label>
            <span>Work type</span>
            <select value={workFilter} onChange={(e) => setWorkFilter(e.target.value as 'All work types' | WorkType)}>
              <option>All work types</option>
              {WORK_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label>
            <span>Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as 'next' | 'recent' | 'company')}>
              <option value="next">Next step date</option>
              <option value="recent">Recently applied</option>
              <option value="company">Company name</option>
            </select>
          </label>
        </section>

        <div className="resultRow">
          <p>Showing {visible.length} of {total} applications. Changes are saved in this browser.</p>
          {(query || stageFilter !== 'All stages' || workFilter !== 'All work types') && (
            <button className="ghostButton" onClick={clearFilters}>Clear filters</button>
          )}
        </div>

        <div className="contentGrid">
          <section aria-label="Applications">
            {visible.length === 0 ? (
              <div className="emptyState">
                <div className="emptyMark">0</div>
                <h2>No applications match those filters</h2>
                <p>Clear the search and filters, or add a new application to start a fresh pipeline.</p>
                <div className="buttonRow center">
                  <button className="primaryButton" onClick={clearFilters}>Clear filters</button>
                  <button className="ghostButton" onClick={openAdd}>Add application</button>
                </div>
              </div>
            ) : (
              <div className="cards">
                {visible.map((item) => {
                  const overdue = item.nextDate && item.nextDate < today && item.stage !== 'Closed'
                  return (
                    <article key={item.id} className={selectedId === item.id ? 'appCard selected' : 'appCard'}>
                      <div className="cardTop">
                        <span className={'stagePill ' + stageClass(item.stage)}>{item.stage}</span>
                        <span className="workType">{item.workType}</span>
                      </div>
                      <button className="cardTitle" onClick={() => setSelectedId(item.id)}>
                        <strong>{item.role}</strong>
                        <span>{item.company}</span>
                      </button>
                      <dl className="facts">
                        <div><dt>Applied</dt><dd>{item.appliedDate ? formatDate(item.appliedDate) : 'Not applied yet'}</dd></div>
                        <div><dt>Location</dt><dd>{item.location}</dd></div>
                        <div><dt>Source</dt><dd>{item.source}</dd></div>
                        <div>
                          <dt>Next step</dt>
                          <dd className={overdue ? 'overdueText' : ''}>
                            {item.nextStep}
                            {item.nextDate ? ', by ' + formatDate(item.nextDate) : ''}
                            {overdue ? ' (overdue)' : ''}
                          </dd>
                        </div>
                      </dl>
                      <div className="progressDots" aria-label={'Stage progress for ' + item.company}>
                        {STAGES.slice(0, 5).map((stage, index) => (
                          <span key={stage} className={index <= STAGES.indexOf(item.stage) && item.stage !== 'Closed' ? 'dot filled' : 'dot'} />
                        ))}
                      </div>
                      <div className="cardActions">
                        <button onClick={() => setSelectedId(item.id)}>View detail</button>
                        {item.stage !== 'Closed' && item.stage !== 'Offer' && (
                          <button onClick={() => advanceStage(item)}>Move to next stage</button>
                        )}
                        <button onClick={() => openEdit(item)}>Edit</button>
                        <button className="danger" onClick={() => deleteApplication(item)}>Delete</button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <aside className="detailPanel" aria-label="Selected application detail">
            {selected ? (
              <>
                <p className="eyebrow">Selected application</p>
                <h2>{selected.role}</h2>
                <p className="companyName">{selected.company}</p>
                <span className={'stagePill ' + stageClass(selected.stage)}>{selected.stage}</span>
                <dl className="detailFacts">
                  <div><dt>Applied date</dt><dd>{selected.appliedDate ? formatDate(selected.appliedDate) : 'Not applied yet'}</dd></div>
                  <div><dt>Next step</dt><dd>{selected.nextStep}</dd></div>
                  <div><dt>Next step date</dt><dd>{formatDate(selected.nextDate)}</dd></div>
                  <div><dt>Location</dt><dd>{selected.location}</dd></div>
                  <div><dt>Work type</dt><dd>{selected.workType}</dd></div>
                  <div><dt>Source</dt><dd>{selected.source}</dd></div>
                </dl>
                <h3>Notes</h3>
                <p className="noteText">{selected.note || 'No notes yet. Edit this application to add preparation points.'}</p>
                <div className="buttonRow">
                  <button className="primaryButton" onClick={() => openEdit(selected)}>Edit application</button>
                  <button className="ghostButton" onClick={() => setSelectedId(null)}>Close detail</button>
                </div>
              </>
            ) : (
              <>
                <p className="eyebrow">How to use this tracker</p>
                <h2>Pick a card to see the full record.</h2>
                <ol className="steps">
                  <li>Save a role before you apply, so good postings never get lost.</li>
                  <li>Move the stage as replies arrive and date every next step.</li>
                  <li>Watch the conversion counts to learn which sources work best.</li>
                  <li>Close roles with a short note, then carry the lesson forward.</li>
                </ol>
                <p className="muted">Sample companies are used throughout this portfolio build.</p>
              </>
            )}
          </aside>
        </div>
      </main>

      {formOpen && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={editingId === null ? 'Add application' : 'Edit application'}>
          <div className="formPanel">
            <div className="formHead">
              <div>
                <p className="eyebrow">{editingId === null ? 'New application' : 'Edit application'}</p>
                <h2>{editingId === null ? 'Add an application' : 'Update this application'}</h2>
              </div>
              <button className="ghostButton" onClick={() => setFormOpen(false)}>Close</button>
            </div>
            <form onSubmit={saveApplication} noValidate>
              <div className="formGrid">
                <label>
                  <span>Company</span>
                  <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" />
                  {errors.company && <small className="error">{errors.company}</small>}
                </label>
                <label>
                  <span>Role</span>
                  <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Role title" />
                  {errors.role && <small className="error">{errors.role}</small>}
                </label>
                <label>
                  <span>Stage</span>
                  <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as Stage })}>
                    {STAGES.map((stage) => <option key={stage}>{stage}</option>)}
                  </select>
                </label>
                <label>
                  <span>Work type</span>
                  <select value={form.workType} onChange={(e) => setForm({ ...form, workType: e.target.value as WorkType })}>
                    {WORK_TYPES.map((type) => <option key={type}>{type}</option>)}
                  </select>
                </label>
                <label>
                  <span>Applied date</span>
                  <input type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} />
                  {errors.appliedDate && <small className="error">{errors.appliedDate}</small>}
                </label>
                <label>
                  <span>Next step date</span>
                  <input type="date" value={form.nextDate} onChange={(e) => setForm({ ...form, nextDate: e.target.value })} />
                </label>
                <label>
                  <span>Location</span>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Remote" />
                </label>
                <label>
                  <span>Source</span>
                  <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="Job board" />
                </label>
              </div>
              <label>
                <span>Next step</span>
                <input value={form.nextStep} onChange={(e) => setForm({ ...form, nextStep: e.target.value })} placeholder="What happens next, and who owns it" />
                {errors.nextStep && <small className="error">{errors.nextStep}</small>}
              </label>
              <label>
                <span>Notes</span>
                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={4} placeholder="Preparation points, contact names or lessons learned" />
              </label>
              <div className="buttonRow">
                <button className="primaryButton" type="submit">{editingId === null ? 'Add application' : 'Save changes'}</button>
                <button className="ghostButton" type="button" onClick={() => setFormOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="footer">
        <strong>Job Application Tracker</strong>
        <span>Built by Ibrahim Khalil Ullah as a portfolio project. All companies and records are sample data.</span>
      </footer>
    </div>
  )
}
