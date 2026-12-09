import { config } from '../config.js'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p>
              <strong>{config.name}</strong>
            </p>
            <p>Online tutoring for GCSE, IGCSE, A Levels and Quran students, worldwide.</p>
          </div>
          <nav aria-label="Footer navigation">
            <ul>
              <li>
                <a href="#grades">Grades &amp; Subjects</a>
              </li>
              <li>
                <a href="#how-it-works">How it works</a>
              </li>
              <li>
                <a href="#testimonials">Reviews</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
              <li>
                <a href="/admin">Admin</a>
              </li>
            </ul>
          </nav>
          <div>
            <p>
              <strong>Grades &amp; track</strong>
            </p>
            <ul>
              <li>GCSE</li>
              <li>IGCSE</li>
              <li>A Levels</li>
              <li>Quran (track)</li>
            </ul>
          </div>
        </div>
        <p className="footer-note">
          &copy; {new Date().getFullYear()} {config.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
