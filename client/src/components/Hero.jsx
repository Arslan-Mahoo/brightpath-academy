import { config } from '../config.js'

export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-heading">
      <div className="container">
        <h1 id="hero-heading">{config.tagline}</h1>
        <p className="lead">
          One-to-one online tutoring for GCSE, IGCSE, A Levels and Quran — friendly expert tutors,
          flexible times across time zones, and a free trial lesson to start.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#contact">
            Book a free trial
          </a>
          <a className="btn btn-secondary" href="#grades">
            View grades &amp; subjects
          </a>
        </div>
        <ul className="hero-stats" aria-label="Academy at a glance">
          <li>
            <strong>20+</strong>
            <span>Subjects</span>
          </li>
          <li>
            <strong>15+</strong>
            <span>Countries</span>
          </li>
          <li>
            <strong>1-to-1</strong>
            <span>Live lessons</span>
          </li>
          <li>
            <strong>Free</strong>
            <span>Trial lesson</span>
          </li>
        </ul>
      </div>
    </section>
  )
}
