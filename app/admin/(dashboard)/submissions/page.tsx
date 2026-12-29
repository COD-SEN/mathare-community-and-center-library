import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Archive,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Inbox,
  MailQuestion,
  XCircle,
} from 'lucide-react'
import { approveSubmission, rejectSubmission } from '@/app/admin/actions'
import {
  archiveSubmissionAction,
  requestSubmissionInfoAction,
} from '@/app/admin/(dashboard)/actions/stories'
import { ConfirmSubmit } from '@/components/admin/confirm-submit'
import { Badge, Card, EmptyState, Flash, PageHeader, formatDateTime } from '@/components/admin/ui'
import { requireCapability, serviceClient } from '@/lib/admin/server'
import { relationshipLabel, STORY_SUBMISSIONS_BUCKET } from '@/lib/stories'

export const metadata: Metadata = { title: 'Submissions' }

type SubmissionsPageProps = {
  searchParams: Promise<{ rejected?: string; requested?: string; error?: string }>
}

type PendingSubmission = {
  id: string
  full_name: string
  email: string
  relationship_key: string
  relationship: string | null
  title: string
  excerpt: string | null
  body: string
  photo_path: string | null
  information_requested: string | null
  created_at: string
}

type ReviewedSubmission = {
  id: string
  full_name: string
  title: string
  status: string
  admin_notes: string | null
  information_requested: string | null
  reviewed_at: string | null
  published_story_id: string | null
  archived_at: string | null
}

const errorMessages: Record<string, string> = {
  notfound: 'That submission could not be found. It may already have been reviewed.',
  approve_failed: 'We could not create a draft story from that submission. Please try again.',
  reject_failed: 'We could not reject that submission. Please try again.',
  info_failed: 'Write a short message (at least 5 characters) explaining what information is needed.',
}

export default async function AdminSubmissionsPage({ searchParams }: SubmissionsPageProps) {
  const params = await searchParams
  const session = await requireCapability('submissions.view', '/admin/submissions')
  const client = serviceClient() ?? session.supabase
  const canReview = session.can('submissions.review')

  const [pendingResult, reviewedResult] = await Promise.all([
    client
      .from('story_submissions')
      .select(
        'id, full_name, email, relationship_key, relationship, title, excerpt, body, photo_path, information_requested, created_at',
      )
      .eq('status', 'pending')
      .is('archived_at', null)
      .order('created_at', { ascending: false }),
    client
      .from('story_submissions')
      .select(
        'id, full_name, title, status, admin_notes, information_requested, reviewed_at, published_story_id, archived_at',
      )
      .in('status', ['approved', 'rejected'])
      .is('archived_at', null)
      .order('reviewed_at', { ascending: false })
      .limit(60),
  ])

  if (pendingResult.error) console.error('Could not load pending submissions', pendingResult.error)
  if (reviewedResult.error) console.error('Could not load reviewed submissions', reviewedResult.error)

  const pending = (pendingResult.data ?? []) as PendingSubmission[]
  const reviewed = (reviewedResult.data ?? []) as ReviewedSubmission[]

  // Private submission photographs are only readable through short-lived signed URLs.
  const signedUrls = new Map<string, string>()
  if (pending.length > 0) {
    await Promise.all(
      pending.map(async (submission) => {
        if (!submission.photo_path) return
        try {
          const { data, error } = await client.storage
            .from(STORY_SUBMISSIONS_BUCKET)
            .createSignedUrl(submission.photo_path, 60 * 60)
          if (!error && data?.signedUrl) signedUrls.set(submission.id, data.signedUrl)
        } catch (signedError) {
          console.error('Could not sign submission photograph', signedError)
        }
      }),
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Our Stories"
        title="Story submissions"
        description="Review stories shared by visitors through the existing public submission form. Approving a submission creates a private draft story and moves its photograph into the public story-images bucket."
      />

      {params.rejected && <Flash>The submission has been rejected and recorded.</Flash>}
      {params.requested && (
        <Flash>
          The request for more information has been noted on the submission. The contributor is
          not emailed automatically — follow up using the email address shown.
        </Flash>
      )}
      {params.error && (
        <Flash tone="error">{errorMessages[params.error] ?? 'That action could not be completed.'}</Flash>
      )}

      <div className="grid gap-6">
        <section aria-labelledby="pending-heading">
          <h2 id="pending-heading" className="admin-card-title mb-3">
            Awaiting review ({pending.length})
          </h2>

          {pending.length === 0 ? (
            <Card>
              <EmptyState icon={Inbox} title="No submissions waiting">
                When a visitor shares their story on the website, it will appear here for review
                before anything is published.
              </EmptyState>
            </Card>
          ) : (
            <ul className="grid gap-4">
              {pending.map((submission) => (
                <li key={submission.id}>
                  <article className="admin-card">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--admin-border)] px-5 py-4">
                      <div className="flex min-w-0 gap-4">
                        {signedUrls.get(submission.id) ? (
                          <a
                            href={signedUrls.get(submission.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0"
                            aria-label={`Open the photograph from ${submission.full_name}`}
                          >
                            <img
                              src={signedUrls.get(submission.id)}
                              alt={`Submitted photograph from ${submission.full_name}`}
                              className="admin-thumb !h-16 !w-16"
                            />
                          </a>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="grid size-16 shrink-0 place-items-center rounded-[9px] border border-dashed border-[var(--admin-border-strong)] text-[10px] text-[var(--admin-faint)]"
                          >
                            No photo
                          </span>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg font-bold leading-snug text-[var(--admin-ink)]">
                            {submission.title}
                          </h3>
                          <p className="mt-1 text-xs text-[var(--admin-muted)]">
                            {submission.full_name} · {submission.email}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                            {relationshipLabel(submission.relationship_key)}
                            {submission.relationship ? ` — ${submission.relationship}` : ''} · Received{' '}
                            {formatDateTime(submission.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap flex-col items-end gap-1">
                        <Badge tone="amber">Pending</Badge>
                        {submission.information_requested && (
                          <Badge tone="red">Information requested</Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4 px-5 py-4">
                      {submission.information_requested && (
                        <p className="rounded-lg border border-[var(--admin-border)] bg-[var(--admin-amber-soft)] p-3 text-xs leading-relaxed text-[var(--admin-ink)]">
                          <strong>Information requested:</strong> {submission.information_requested}
                        </p>
                      )}

                      <details className="group">
                        <summary className="admin-link cursor-pointer text-sm">
                          Read the complete submission
                        </summary>
                        <div className="mt-3 grid gap-3 rounded-lg border border-[var(--admin-border)] bg-[#fafcfb] p-4 text-sm leading-relaxed text-[var(--admin-ink)]">
                          {submission.excerpt && (
                            <div>
                              <p className="admin-label">Excerpt</p>
                              <p className="whitespace-pre-line">{submission.excerpt}</p>
                            </div>
                          )}
                          <div>
                            <p className="admin-label">Story</p>
                            <p className="whitespace-pre-line">{submission.body}</p>
                          </div>
                        </div>
                      </details>

                      {canReview && (
                        <div className="flex flex-wrap items-start gap-2">
                          <form action={approveSubmission}>
                            <input type="hidden" name="submissionId" value={submission.id} />
                            <ConfirmSubmit
                              message={`Approve this submission and create a draft story from "${submission.title}"?`}
                              className="admin-btn admin-btn-primary admin-btn-sm"
                            >
                              <CheckCircle2 size={15} aria-hidden="true" />
                              Approve and create draft
                            </ConfirmSubmit>
                          </form>

                          <details className="admin-dropdown">
                            <summary className="admin-btn admin-btn-outline admin-btn-sm">
                              <MailQuestion size={15} aria-hidden="true" />
                              Request information
                            </summary>
                            <div className="admin-dropdown-panel !left-0 !right-auto p-4">
                              <form action={requestSubmissionInfoAction} className="grid gap-3">
                                <input type="hidden" name="id" value={submission.id} />
                                <input type="hidden" name="returnTo" value="/admin/submissions" />
                                <label htmlFor={`info-${submission.id}`} className="admin-label">
                                  What information is missing?
                                </label>
                                <textarea
                                  id={`info-${submission.id}`}
                                  name="message"
                                  rows={3}
                                  required
                                  minLength={5}
                                  maxLength={2000}
                                  className="admin-textarea"
                                  placeholder="e.g. Ask the contributor to confirm the spelling of their name."
                                />
                                <button type="submit" className="admin-btn admin-btn-primary admin-btn-sm">
                                  Save request
                                </button>
                              </form>
                            </div>
                          </details>

                          <details className="admin-dropdown">
                            <summary className="admin-btn admin-btn-outline admin-btn-sm text-[var(--admin-danger)]">
                              <XCircle size={15} aria-hidden="true" />
                              Reject
                            </summary>
                            <div className="admin-dropdown-panel !left-0 !right-auto p-4">
                              <form action={rejectSubmission} className="grid gap-3">
                                <input type="hidden" name="submissionId" value={submission.id} />
                                <label htmlFor={`reject-${submission.id}`} className="admin-label">
                                  Reason (internal note)
                                </label>
                                <textarea
                                  id={`reject-${submission.id}`}
                                  name="admin_notes"
                                  rows={3}
                                  maxLength={2000}
                                  className="admin-textarea"
                                  placeholder="Optional note explaining the decision."
                                />
                                <button type="submit" className="admin-btn admin-btn-danger admin-btn-sm">
                                  Reject submission
                                </button>
                              </form>
                            </div>
                          </details>
                        </div>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="reviewed-heading">
          <h2 id="reviewed-heading" className="admin-card-title mb-3">
            Reviewed submissions
          </h2>
          <Card flush>
            {reviewed.length === 0 ? (
              <EmptyState icon={Archive} title="Nothing reviewed yet">
                Approved and rejected submissions will be listed here with their history.
              </EmptyState>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Submission</th>
                      <th scope="col">Contributor</th>
                      <th scope="col">Status</th>
                      <th scope="col">Reviewed</th>
                      <th scope="col">Notes</th>
                      <th scope="col">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewed.map((submission) => (
                      <tr key={submission.id}>
                        <td className="admin-table-title">{submission.title}</td>
                        <td>{submission.full_name}</td>
                        <td>
                          <Badge tone={submission.status}>{submission.status}</Badge>
                        </td>
                        <td className="whitespace-nowrap">{formatDateTime(submission.reviewed_at)}</td>
                        <td>
                          <span className="line-clamp-2 max-w-70 text-xs text-[var(--admin-muted)]">
                            {submission.admin_notes || submission.information_requested || '—'}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            {submission.published_story_id && (
                              <Link
                                href={`/admin/stories/${submission.published_story_id}`}
                                className="admin-btn admin-btn-ghost admin-btn-sm"
                              >
                                <ExternalLink size={14} aria-hidden="true" />
                                Open story
                              </Link>
                            )}
                            {canReview && (
                              <form action={archiveSubmissionAction}>
                                <input type="hidden" name="id" value={submission.id} />
                                <input type="hidden" name="returnTo" value="/admin/submissions" />
                                <ConfirmSubmit
                                  message={`Archive the submission "${submission.title}"? It will be hidden from this list but kept in the database.`}
                                  className="admin-btn admin-btn-ghost admin-btn-sm"
                                >
                                  <Archive size={14} aria-hidden="true" />
                                  Archive
                                </ConfirmSubmit>
                              </form>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </section>
      </div>
    </>
  )
}
