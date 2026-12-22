'use client'

import { useEffect, useState } from 'react'
import { ISSUE_REPORTS_KEY, readIssueReports, type IssueReport } from '@/components/dashboard/issueReports'
import '../../dashboard/dashboard.css'
import '../../dashboard/dashboard-refresh.css'
import '../../dashboard/dashboard-features.css'

export default function FounderReportsPage() {
  const [reports, setReports] = useState<IssueReport[]>([])
  const [error, setError] = useState(false)

  useEffect(() => {
    function refresh() {
      try { setReports(readIssueReports()); setError(false) }
      catch { setError(true) }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === ISSUE_REPORTS_KEY) refresh()
    }
    refresh()
    window.addEventListener('storage', onStorage)
    window.addEventListener('chraka-issue-reports-updated', refresh)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('chraka-issue-reports-updated', refresh)
    }
  }, [])

  return (
    <main className="chraka ch-founder-reports">
      <section className="ch-page ch-issue-page">
        <div className="ch-page-header">
          <div><p className="ch-label">Founders dashboard</p><h1 className="ch-page-title">User reports</h1></div>
          <a className="ch-btn ch-btn-secondary" href="/dashboard">Client dashboard</a>
        </div>
        <p className="ch-issue-note">Local preview · Reports are stored in this browser.</p>
        {error && <p role="alert">Reports could not be loaded.</p>}
        {!error && reports.length === 0 && <div className="ch-card ch-issue-card"><h2>No reports yet</h2><p>Reports submitted from the client dashboard will appear here.</p></div>}
        <div className="ch-issue-list">
          {reports.map(report => (
            <article className="ch-card ch-issue-card" key={report.id}>
              <div className="ch-issue-report-heading"><h2>{report.category}</h2><time dateTime={report.createdAt}>{new Date(report.createdAt).toLocaleString()}</time></div>
              <p className="ch-issue-description">{report.description}</p>
              {report.screenshot && <img className="ch-issue-image" src={report.screenshot} alt="Attached issue screenshot" />}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
