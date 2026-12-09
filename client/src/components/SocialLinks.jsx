import { config } from '../config.js'

const NETWORKS = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'x', label: 'X' },
]

export default function SocialLinks() {
  return (
    <section className="section" id="social" aria-labelledby="social-heading">
      <div className="container">
        <h2 className="section-title" id="social-heading">
          Follow us
        </h2>
        <p className="section-sub">
          Social links are placeholders for now — real profiles will be added before launch.
        </p>
        <ul className="social-list">
          {NETWORKS.map((n) => {
            const url = config.social[n.key] || '#'
            return (
              <li key={n.key}>
                <a className="btn btn-social" href={url} title={url === '#' ? `${n.label} (link coming soon)` : n.label}>
                  {n.label}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
