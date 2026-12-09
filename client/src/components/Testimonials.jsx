import { useCallback, useEffect, useRef, useState } from 'react'

// Fallback dummy data — used only if the API is unreachable.
const FALLBACK_TESTIMONIALS = [
  {
    name: 'Ayesha Khan',
    country: 'Pakistan',
    course: 'IGCSE Chemistry',
    quote:
      'My daughter went from struggling with Chemistry to scoring an A. Her tutor explains every topic slowly and checks her understanding before moving on.',
  },
  {
    name: 'Omar Farouk',
    country: 'United Kingdom',
    course: 'GCSE Maths',
    quote:
      'The free trial convinced us. Lessons are calm, well planned, and my son finally enjoys Maths. His mock results improved in one term.',
  },
  {
    name: 'Maryam Ahmed',
    country: 'United Arab Emirates',
    course: 'Quran — Tajweed',
    quote:
      'Our Quran teacher is patient and kind. My 8-year-old looks forward to every lesson and her Tajweed has improved so much in three months.',
  },
  {
    name: 'Daniel Smith',
    country: 'United States',
    course: 'A Level Physics',
    quote:
      'I was behind on mechanics before my A Levels. The one-to-one sessions and past-paper practice helped me move from a D to a B.',
  },
  {
    name: 'Fatima Noor',
    country: 'Canada',
    course: 'IGCSE Biology',
    quote:
      'Flexible timing across time zones was the deciding factor for us. Lessons are recorded in notes we can revise from, and the tutor replies quickly.',
  },
  {
    name: 'Bilal Hussain',
    country: 'Saudi Arabia',
    course: 'Quran — Hifz',
    quote:
      'A structured Hifz plan with weekly revision made memorisation manageable for my son. The teacher tracks progress and keeps parents updated.',
  },
]

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState(FALLBACK_TESTIMONIALS)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(null)

  useEffect(() => {
    fetch('/api/testimonials')
      .then((r) => r.json())
      .then((data) => {
        if (data && data.testimonials && data.testimonials.length) {
          setTestimonials(data.testimonials)
        }
      })
      .catch(() => {
        // Keep the fallback dummy data — the carousel never renders empty.
      })
  }, [])

  const goTo = useCallback(
    (i) => {
      if (!testimonials.length) return
      setIndex(((i % testimonials.length) + testimonials.length) % testimonials.length)
    },
    [testimonials.length],
  )

  // Auto-advance every 5s; paused on hover (and while paused state is set).
  useEffect(() => {
    if (paused || testimonials.length <= 1) return undefined
    const timer = setInterval(() => goTo(index + 1), 5000)
    return () => clearInterval(timer)
  }, [paused, index, goTo, testimonials.length])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') goTo(index - 1)
    if (e.key === 'ArrowRight') goTo(index + 1)
  }

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 40) goTo(index + (dx < 0 ? 1 : -1))
    touchStartX.current = null
  }

  return (
    <section className="section" id="testimonials" aria-labelledby="testimonials-heading">
      <div className="container">
        <h2 className="section-title" id="testimonials-heading">
          What families say
        </h2>
        <p className="section-sub">
          Dummy testimonials for now — real reviews will replace these when the academy launches.
        </p>
        <div
          className="carousel"
          tabIndex="0"
          aria-roledescription="carousel"
          aria-label="Student testimonials"
          aria-live="polite"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="carousel-track"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {testimonials.map((t) => (
              <article className="testimonial-card" key={t.name}>
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <p className="testimonial-name">{t.name}</p>
                <p className="testimonial-meta">
                  {t.course} · {t.country}
                </p>
              </article>
            ))}
          </div>
        </div>
        <div className="carousel-controls">
          <button
            className="carousel-btn btn"
            type="button"
            aria-label="Previous testimonial"
            onClick={() => goTo(index - 1)}
          >
            &#8249;
          </button>
          <div className="dots" role="tablist" aria-label="Choose testimonial">
            {testimonials.map((t, i) => (
              <button
                key={t.name}
                type="button"
                className={`dot${i === index ? ' active' : ''}`}
                aria-label={`Go to testimonial ${i + 1}`}
                aria-current={i === index ? 'true' : 'false'}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <button
            className="carousel-btn btn"
            type="button"
            aria-label="Next testimonial"
            onClick={() => goTo(index + 1)}
          >
            &#8250;
          </button>
        </div>
      </div>
    </section>
  )
}
