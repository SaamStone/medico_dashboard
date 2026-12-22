'use client'

import { useState, type FormEvent } from 'react'
import { ISSUE_CATEGORIES, saveIssueReport } from './issueReports'

export default function IssueReportPage() {
  const [category, setCategory] = useState<typeof ISSUE_CATEGORIES[number]>(ISSUE_CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [screenshot, setScreenshot] = useState<string>()
  const [filename, setFilename] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!description.trim()) return
    try {
      saveIssueReport({ id: crypto.randomUUID(), category, description: description.trim(), screenshot, createdAt: new Date().toISOString() })
      setSubmitted(true)
      setMessage('')
    } catch {
      setMessage('The report could not be saved in this browser. Try removing the screenshot or freeing browser storage.')
    }
  }

  return (
    <section className="ch-page ch-issue-page">
      <div className="ch-page-header">
        <div><p className="ch-label">Help &amp; Support</p><h1 className="ch-page-title">Report an issue</h1></div>
      </div>
      <div className="ch-card ch-issue-card">
        {submitted ? (
          <div role="status" className="ch-issue-success">
            <h2>Report saved</h2>
            <p>Your report is available in the founders’ reports view in this browser.</p>
            <button className="ch-btn ch-btn-primary" onClick={() => {
              setSubmitted(false); setDescription(''); setScreenshot(undefined); setFilename(''); setCategory(ISSUE_CATEGORIES[0])
            }}>Report another issue</button>
          </div>
        ) : (
          <form onSubmit={submit} className="ch-issue-form">
            <div><h2>Tell us what happened</h2><p>Describe the problem so the team can understand it.</p></div>
            <label>Issue category
              <select className="ch-input" value={category} onChange={e => setCategory(e.target.value as typeof category)}>
                {ISSUE_CATEGORIES.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>Description
              <textarea className="ch-input" required maxLength={2000} rows={6} value={description}
                onChange={e => setDescription(e.target.value)} placeholder="What happened, and what did you expect?" />
            </label>
            <label>Screenshot <span className="ch-issue-optional">Optional · PNG or JPEG, up to 1 MB</span>
              <input type="file" accept="image/png,image/jpeg" onChange={e => {
                const file = e.target.files?.[0]
                setScreenshot(undefined); setFilename(''); setMessage('')
                if (!file) return
                if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 1024 * 1024) {
                  setMessage('Choose a PNG or JPEG image smaller than 1 MB.')
                  e.target.value = ''
                  return
                }
                const reader = new FileReader()
                reader.onload = () => { setScreenshot(String(reader.result)); setFilename(file.name) }
                reader.onerror = () => setMessage('The screenshot could not be read. Please choose it again.')
                reader.readAsDataURL(file)
              }} />
            </label>
            {filename && <span className="ch-issue-optional">Attached {filename}</span>}
            <p className="ch-issue-note">Please leave medical records and personal health details out of your report.</p>
            {message && <p role="alert" className="ch-issue-error">{message}</p>}
            <button className="ch-btn ch-btn-primary" type="submit" disabled={!description.trim()}>Submit report</button>
          </form>
        )}
      </div>
    </section>
  )
}
