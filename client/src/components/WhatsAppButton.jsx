import { config } from '../config.js'

// WhatsApp floating button.
// Empty WHATSAPP_NUMBER = "coming soon" (links nowhere, never breaks).
// With a number set, it becomes a wa.me link with a pre-filled message.
export default function WhatsAppButton() {
  const number = (config.WHATSAPP_NUMBER || '').replace(/\D/g, '')
  const href = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(
        config.WHATSAPP_MESSAGE || 'Hello, I would like a free trial lesson.',
      )}`
    : '#'
  const label = number ? 'Chat with us on WhatsApp' : 'WhatsApp coming soon'

  return (
    <a className="whatsapp-btn btn" href={href} title={label} aria-label={label}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2z" fill="#1F2937" />
        <path
          d="M9 8.5c.3 2.5 2 5.7 4.5 6.5l1.5-1.5 2.5 1c-.5 1.5-1.5 2-3 1.5C11 15 7.5 11.5 7 8.5c-.5-1.5 0-2.5 1-3l1.5 2-0.5 1z"
          fill="#BFE3C6"
        />
      </svg>
    </a>
  )
}
