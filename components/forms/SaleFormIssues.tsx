'use client'

import { SALE_ISSUE_ANCHORS, type SaleSubmitIssue } from '@/lib/forms/sale-form-validation'

export function jumpToSaleIssue(field: string) {
  const anchor = SALE_ISSUE_ANCHORS[field] || field
  const el =
    document.getElementById(anchor) ||
    document.querySelector(`[name="${CSS.escape(anchor)}"]`)
  if (!(el instanceof HTMLElement)) {
    document.getElementById('sale-form-issues')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (typeof el.focus === 'function') el.focus({ preventScroll: true })
}

export function SaleFormIssues({
  issues,
  gpsMismatchAcknowledged,
  onGpsMismatchAck,
  locationMismatchAcknowledged,
  onLocationMismatchAck,
  id = 'sale-form-issues',
}: {
  issues: SaleSubmitIssue[]
  gpsMismatchAcknowledged: boolean
  onGpsMismatchAck: (next: boolean) => void
  locationMismatchAcknowledged: boolean
  onLocationMismatchAck: (next: boolean) => void
  id?: string
}) {
  if (!issues.length) return null

  const gpsIssue = issues.find((issue) => issue.field === 'gps_mismatch')
  const locationIssue = issues.find((issue) => issue.field === 'location_mismatch')

  return (
    <div
      id={id}
      role="alert"
      aria-live="assertive"
      className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
    >
      <p className="font-medium text-destructive">
        {issues.length === 1
          ? '1 problem is blocking save'
          : `${issues.length} problems are blocking save`}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Tap a line to jump to that field.
      </p>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-foreground">
        {issues.map((issue) => (
          <li key={`${issue.field}:${issue.message}`}>
            <button
              type="button"
              className="text-left underline-offset-2 hover:underline"
              onClick={() => jumpToSaleIssue(issue.field)}
            >
              <span className="font-medium">{issue.label}:</span> {issue.message}
            </button>
          </li>
        ))}
      </ol>
      {gpsIssue ? (
        <label className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-950 dark:text-amber-100">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={gpsMismatchAcknowledged}
            onChange={(event) => onGpsMismatchAck(event.target.checked)}
          />
          <span>
            Save anyway — GPS is outside the registered state. Odyssey may reject this claim.
          </span>
        </label>
      ) : null}
      {locationIssue ? (
        <label className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-950 dark:text-amber-100">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={locationMismatchAcknowledged}
            onChange={(event) => onLocationMismatchAck(event.target.checked)}
          />
          <span>Save anyway — city or street names a different state than the locked location.</span>
        </label>
      ) : null}
    </div>
  )
}
