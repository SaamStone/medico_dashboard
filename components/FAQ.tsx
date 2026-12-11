'use client'

import { useState } from 'react'

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="M12 5v14" />
  </svg>
)

const faqs = [
  {
    q: 'Is Medico a real medical product?',
    a: 'No. Medico is a product prototype. All names, records, results and profiles shown on this site are sample information for demonstration only, and nothing here is medical advice.',
  },
  {
    q: 'Can I add my family to my account?',
    a: 'Family profiles — a separate profile and blood profile card for each person — require a plan that supports multiple people, such as Family or Complete. The Individual plan is for one person only.',
  },
  {
    q: 'How does the AI health assistant work?',
    a: 'The AI assistant can summarise your records and answer questions about your results. It is a consent-based feature: it stays off until you choose to enable it, and you can turn it off at any time. It does not replace professional medical advice.',
  },
  {
    q: 'Can I connect my fitness tracker?',
    a: 'Yes. Fitness app connections let you sync steps, sleep and activity from apps you already use. Like the AI assistant, this is a consent-based feature — nothing connects without your permission, and you choose what to share.',
  },
  {
    q: 'Is my health data secure?',
    a: 'This is a prototype, so no real health data should be entered. In a finished product, records would be encrypted in storage and in transit, with access controlled by you. Always confirm the security details of any real service before trusting it with health information.',
  },
  {
    q: 'Can I cancel or change my plan?',
    a: 'In a finished product, you could change or cancel your plan at any time. The prices shown here are sample pricing for the prototype and are not charged.',
  },
]

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="faq-item">
      <button
        className="faq-summary"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{q}</span>
        <span style={{ transform: open ? 'rotate(45deg)' : 'none', transition: 'transform 0.25s ease', flexShrink: 0 }}>
          <PlusIcon />
        </span>
      </button>
      {open && <p className="faq-answer">{a}</p>}
    </div>
  )
}

export default function FAQ() {
  return (
    <section id="faq" className="faq-section">
      <div className="section-rail faq-layout">
        <div className="reveal">
          <p className="eyebrow eyebrow-green">A FEW USEFUL DETAILS</p>
          <h2 className="faq-heading">
            Questions,<br />answered.
          </h2>
        </div>

        <div className="faq-list reveal" data-delay="1">
          {faqs.map((f) => (
            <FAQItem key={f.q} q={f.q} a={f.a} />
          ))}
        </div>
      </div>
    </section>
  )
}
