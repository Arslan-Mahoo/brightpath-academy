import { useEffect } from 'react'
import { config } from './config.js'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import GradesSubjects from './components/GradesSubjects.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import Testimonials from './components/Testimonials.jsx'
import ContactForm from './components/ContactForm.jsx'
import SocialLinks from './components/SocialLinks.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import Admin from './components/Admin.jsx'

// Sections in order: header, hero, grades & subjects, how it works,
// testimonials, contact, social links, footer — plus the floating
// WhatsApp button.
// ROUTING (simple, no router library): /admin renders the admin panel
// (see components/Admin.jsx); every other path renders the public site.
// Express serves index.html for unknown paths (SPA fallback), and Vite
// does the same in dev, so /admin loads this app and lands here.
export default function App() {
  const isAdmin = window.location.pathname === '/admin'

  useEffect(() => {
    document.title = isAdmin
      ? `Admin — ${config.name}`
      : `${config.name} — Online Tutoring for GCSE, IGCSE, A Levels & Quran`
  }, [isAdmin])

  if (isAdmin) {
    return <Admin />
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <GradesSubjects />
        <HowItWorks />
        <Testimonials />
        <ContactForm />
        <SocialLinks />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
