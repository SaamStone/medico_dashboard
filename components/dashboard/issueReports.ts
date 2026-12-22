export const ISSUE_REPORTS_KEY = 'chraka.issue-reports.v1'

export const ISSUE_CATEGORIES = ['Something isn’t working', 'Records', 'Booking', 'AI answers', 'Account', 'Other'] as const

export type IssueReport = {
  id: string
  category: typeof ISSUE_CATEGORIES[number]
  description: string
  screenshot?: string
  createdAt: string
}

export function readIssueReports(): IssueReport[] {
  const raw = window.localStorage.getItem(ISSUE_REPORTS_KEY)
  if (!raw) return []
  const parsed: unknown = JSON.parse(raw)
  return Array.isArray(parsed) ? parsed as IssueReport[] : []
}

export function saveIssueReport(report: IssueReport) {
  window.localStorage.setItem(ISSUE_REPORTS_KEY, JSON.stringify([report, ...readIssueReports()]))
  window.dispatchEvent(new Event('chraka-issue-reports-updated'))
}
