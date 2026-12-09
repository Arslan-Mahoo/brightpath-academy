// Grades & Subjects — the public catalogue.
// MODEL (see AGENTS.md): GCSE, IGCSE and A Levels are GRADES, not
// subjects. Quran is a separate learning TRACK, not a grade.
// A grade/track HAS MANY subjects; each subject has:
//   - "Syllabus" — the curriculum topics for that subject
//   - "Past Papers" — exam past papers (or, for Quran, practice material)
// Pattern: grade/track cards at the top act as tabs — clicking one
// selects it (one grade open at a time) and shows its subjects below.
// Data comes from GET /api/grades; if the API fails, a small inline
// fallback (same shape) is used so the section never renders empty.

import { useEffect, useState } from 'react'

const TAG_CLASSES = ['tag-blue', 'tag-peach', 'tag-mint']

// Fallback dummy data — used only if the API is unreachable.
// (The full catalogue lives in the database, seeded by server/seed.js.)
const FALLBACK_GRADES = [
  {
    id: 1, slug: 'gcse', name: 'GCSE', kind: 'grade', tag: 'Ages 14–16',
    description: 'Maths, English, Sciences and more — syllabus-focused lessons and exam technique.',
    subjects: [
      { id: 1, name: 'Mathematics', description: 'Number, algebra, geometry and statistics.', syllabus: [{ title: 'Number', detail: 'Fractions, decimals, percentages and ratio.' }, { title: 'Algebra', detail: 'Equations, inequalities and graphs.' }], past_papers: [{ title: 'Mathematics Paper 1', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] },
      { id: 2, name: 'Biology', description: 'Cells, organisms, ecology and human biology.', syllabus: [{ title: 'Cell biology', detail: 'Cell structure, transport and division.' }], past_papers: [{ title: 'Biology Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] },
    ],
  },
  {
    id: 2, slug: 'igcse', name: 'IGCSE', kind: 'grade', tag: 'Ages 14–16',
    description: 'Cambridge and Edexcel IGCSE support worldwide.',
    subjects: [
      { id: 3, name: 'Mathematics', description: 'IGCSE Maths — number, algebra, geometry and statistics.', syllabus: [{ title: 'Number', detail: 'Indices, surds and standard form.' }], past_papers: [{ title: 'Mathematics 0580 Paper 2', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] },
    ],
  },
  {
    id: 3, slug: 'a-levels', name: 'A Levels', kind: 'grade', tag: 'Ages 16–18',
    description: 'Advanced Maths, Sciences and more.',
    subjects: [
      { id: 4, name: 'Physics', description: 'Mechanics, fields, particles and practical skills.', syllabus: [{ title: 'Mechanics', detail: 'Motion, forces and energy.' }], past_papers: [{ title: 'Physics Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper', file_url: '', external_url: '' }] },
    ],
  },
  {
    id: 4, slug: 'quran', name: 'Quran', kind: 'track', tag: 'All ages',
    description: 'Reading, Tajweed and Hifz with patient, qualified teachers.',
    subjects: [
      { id: 5, name: 'Tajweed', description: 'Correct pronunciation and the rules of Tajweed.', syllabus: [{ title: 'Makharij', detail: 'Where each Arabic letter is pronounced from.' }], past_papers: [{ title: 'Tajweed Rules — Practice Exercises 1', board: 'Academy', year: null, session: 'Practice', kind: 'practice', file_url: '', external_url: '' }] },
    ],
  },
]

// One past paper / practice item. A paper with a file or external link
// gets a Download/View button; without one it says "Available soon —
// ask us" — never a broken link.
function PaperLink({ paper }) {
  const label = paper.kind === 'practice' ? 'Practice material' : 'Past paper'
  const meta = [paper.board, paper.year, paper.session].filter(Boolean).join(' · ')
  const href = paper.file_url || paper.external_url || ''
  return (
    <li className="paper-item">
      <span>
        <strong>{paper.title}</strong>
        <span className="paper-meta">
          {label}
          {meta ? ` · ${meta}` : ''}
        </span>
      </span>
      {href ? (
        <a className="btn btn-small btn-mint" href={href} target="_blank" rel="noreferrer">
          {paper.file_url ? 'Download' : 'View'}
        </a>
      ) : (
        <span className="paper-soon">Available soon — ask us</span>
      )}
    </li>
  )
}

function SubjectCard({ subject }) {
  const isQuranPractice = (subject.past_papers || []).some((p) => p.kind === 'practice')
  return (
    <article className="card subject-card">
      <h4>{subject.name}</h4>
      {subject.description ? <p>{subject.description}</p> : null}
      <h5>Syllabus</h5>
      {(subject.syllabus || []).length ? (
        <ul className="syllabus-list">
          {subject.syllabus.map((item) => (
            <li key={item.id || item.title}>
              <strong>{item.title}</strong>
              {item.detail ? ` — ${item.detail}` : ''}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted-text">Syllabus coming soon.</p>
      )}
      <h5>{isQuranPractice ? 'Practice material' : 'Past Papers'}</h5>
      {(subject.past_papers || []).length ? (
        <ul className="paper-list">
          {subject.past_papers.map((paper) => (
            <PaperLink key={paper.id || paper.title} paper={paper} />
          ))}
        </ul>
      ) : (
        <p className="muted-text">Past papers coming soon.</p>
      )}
    </article>
  )
}

export default function GradesSubjects() {
  const [grades, setGrades] = useState(FALLBACK_GRADES)
  const [selectedSlug, setSelectedSlug] = useState('gcse')

  useEffect(() => {
    fetch('/api/grades')
      .then((r) => r.json())
      .then((data) => {
        if (data && data.grades && data.grades.length) {
          setGrades(data.grades)
          // Keep the selection valid if the API data differs.
          setSelectedSlug((slug) =>
            data.grades.some((g) => g.slug === slug) ? slug : data.grades[0].slug,
          )
        }
      })
      .catch(() => {
        // Keep the fallback dummy data — the section never renders empty.
      })
  }, [])

  const selected = grades.find((g) => g.slug === selectedSlug) || grades[0]

  return (
    <section className="section" id="grades" aria-labelledby="grades-heading">
      <div className="container">
        <h2 className="section-title" id="grades-heading">
          Grades &amp; Subjects
        </h2>
        <p className="section-sub">
          Choose a grade — GCSE, IGCSE or A Levels — or the Quran track, then explore its
          subjects, their syllabus and past papers. A tutor who knows the syllabus, a plan
          for your child, and regular progress updates for parents.
        </p>
        <div className="card-grid" role="tablist" aria-label="Choose a grade or track">
          {grades.map((g, i) => (
            <article className={`card grade-card${g.slug === selectedSlug ? ' selected' : ''}`} key={g.slug}>
              <span className={`tag ${TAG_CLASSES[i % TAG_CLASSES.length]}`}>
                {g.kind === 'track' ? 'Track' : 'Grade'} · {g.tag}
              </span>
              <h3>{g.name}</h3>
              <p>{g.description}</p>
              <button
                className="btn btn-small btn-primary"
                type="button"
                role="tab"
                aria-selected={g.slug === selectedSlug}
                aria-controls="grade-subjects"
                onClick={() => setSelectedSlug(g.slug)}
              >
                {g.slug === selectedSlug ? 'Showing subjects' : `View ${g.name} subjects`}
              </button>
            </article>
          ))}
        </div>

        {selected ? (
          <div id="grade-subjects" className="grade-subjects" aria-live="polite">
            <h3>
              {selected.name} — subjects
              {selected.kind === 'track' ? ' (Quran track)' : ''}
            </h3>
            <div className="subject-grid">
              {(selected.subjects || []).map((s) => (
                <SubjectCard key={s.id || s.name} subject={s} />
              ))}
            </div>
            {(selected.subjects || []).length === 0 ? (
              <p className="muted-text">No subjects listed for this grade yet.</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
