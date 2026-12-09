const STEPS = [
  {
    n: 1,
    title: 'Book a free trial',
    text: 'Tell us the subject, level and goals using the contact form below. We match you with a tutor and arrange a free trial lesson.',
  },
  {
    n: 2,
    title: 'Meet your tutor',
    text: 'Join a live one-to-one lesson online. Your tutor checks your level, sets a plan, and answers your questions.',
  },
  {
    n: 3,
    title: 'Learn and progress',
    text: 'Regular lessons at times that suit your time zone, with notes, homework and progress updates for parents.',
  },
]

export default function HowItWorks() {
  return (
    <section className="section section-light" id="how-it-works" aria-labelledby="how-heading">
      <div className="container">
        <h2 className="section-title" id="how-heading">
          How it works
        </h2>
        <p className="section-sub">
          Starting is simple — most students have their first lesson within a few days.
        </p>
        <div className="card-grid steps-grid">
          {STEPS.map((s) => (
            <article className="card" key={s.n}>
              <span className="step-number">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
