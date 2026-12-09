import { useState } from 'react'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'GCSE', message: '' })
  const [status, setStatus] = useState({ text: '', kind: '' })
  const [sending, setSending] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    setStatus({ text: 'Sending…', kind: '' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject,
          message: form.message.trim(),
        }),
      })
      const data = await res.json()
      if (res.status === 201 && data.ok) {
        setStatus({
          text: 'Thank you! Your message has been received. We will reply within 24 hours.',
          kind: 'success',
        })
        setForm({ name: '', email: '', subject: 'GCSE', message: '' })
      } else {
        setStatus({ text: data.error || 'Something went wrong. Please try again.', kind: 'error' })
      }
    } catch {
      setStatus({
        text: 'Could not send your message. Please check your connection and try again.',
        kind: 'error',
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="section section-light" id="contact" aria-labelledby="contact-heading">
      <div className="container">
        <h2 className="section-title" id="contact-heading">
          Book a free trial
        </h2>
        <p className="section-sub">
          Send us a message and we will reply within 24 hours to arrange your free trial lesson.
        </p>
        <div className="contact-wrap">
          <div className="contact-info">
            <h3>Contact us</h3>
            <ul>
              <li>One-to-one live online lessons</li>
              <li>Flexible times across time zones</li>
              <li>GCSE, IGCSE, A Levels and the Quran track</li>
              <li>Free trial lesson — no payment needed</li>
            </ul>
            <p>Prefer WhatsApp? Use the green button at the bottom-right of the page (coming soon).</p>
          </div>
          <form onSubmit={onSubmit} noValidate>
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength="100"
              placeholder="e.g. Ayesha Khan"
              value={form.name}
              onChange={update('name')}
            />

            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength="200"
              placeholder="you@example.com"
              value={form.email}
              onChange={update('email')}
            />

            <label htmlFor="subject">Grade / track you are interested in</label>
            <select id="subject" name="subject" value={form.subject} onChange={update('subject')}>
              <option value="GCSE">GCSE</option>
              <option value="IGCSE">IGCSE</option>
              <option value="A Levels">A Levels</option>
              <option value="Quran">Quran</option>
              <option value="Other">Other / not sure yet</option>
            </select>

            <label htmlFor="message">Your message</label>
            <textarea
              id="message"
              name="message"
              rows="5"
              required
              maxLength="2000"
              placeholder="Tell us the student's level, subjects and goals…"
              value={form.message}
              onChange={update('message')}
            />

            <button className="btn btn-primary" type="submit" disabled={sending}>
              {sending ? 'Sending…' : 'Send message'}
            </button>
            <p className={`form-status ${status.kind}`} role="status" aria-live="polite">
              {status.text}
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
