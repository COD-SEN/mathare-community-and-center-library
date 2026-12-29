import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CircleAlert, CircleCheck, CircleX, ExternalLink, Inbox, Mail } from 'lucide-react'
import { approveSubmission, rejectSubmission } from '@/app/admin/actions'
import { getAdminSession } from '@/lib/admin'
import { ADMIN_HOME_PATH, LOGIN_PATH } from '@/lib/auth/paths'
import { formatDate } from '@/lib/format'
import { relationshipLabel, STORY_SUBMISSIONS_BUCKET } from '@/lib/stories'
import { createAdminClient } from '@/lib/supabase/admin'

export const metadata: Metadata = { title: 'Submissions' }

type SubmissionsPageProps = {
  searchParams: Promise<{ rejected?: string; error?: string }>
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
  created_at: string
}

type ReviewedSubmission = {
  id: string
  full_name: string
  title: string
  status: string
  admin_notes: string | null
  reviewed_at: string | null
  published_story_id: string | null
}

const errorMessages: Record<string, string> = {
  notfound: 'That submission could not be found. It may already have been reviewed.',
  approve_failed: 'We could not create a draft story from that submission. Please try again.',
  reject_failed: 'We could not reject that submission. Please try again.',
}

const dangerButton =
  'btn btn-outline btn-sm border-destructive text-destructive hover:bg-destructive hover:text-primary-foreground'

export default async function AdminSubmissionsPage({ searchParams }: SubmissionsPageProps) {
  const params = await searchParams

  const session = await getAdminSession()
  if (!session || !session.user) {
    redirect(`${LOGIN_PATH}?next=/admin/submissions`)
  }
  if (!session.isAdmin) {
    redirect(ADMIN_HOME_PATH)
  }
  const { supabase } = session

  const [pendingResult, reviewedResult] = await Promise.all([
    supabase
      .from('story_submissions')
      .select(
        'id, full_name, email, relationship_key, relationship, title, excerpt, body, photo_path, created_at',
      )
      .eq('status', 'pending')
      .order('created_at', { ascending: false }),
    supabase
      .from('story_submissions')
      .select('id, full_name, title, status, admin_notes, reviewed_at, published_story_id')
      .in('status', ['approved', 'rejected'])
      .order('reviewed_at', { ascending: false })
      .limit(50),
  ])

  if (pendingResult.error) console.error('Could not load pending submissions', pendingResult.error)
  if (reviewedResult.error) {
    console.error('Could not load reviewed submissions', reviewedResult.error)
  }

  const pending = (pendingResult.data ?? []) as PendingSubmission[]
  const reviewed = (reviewedResult.data ?? []) as ReviewedSubmission[]

  // Private submission photographs are only readable through short-lived signed URLs.
  const signedUrls = new Map<string, string>()
  const storage = createAdminClient()
  if (storage && pending.length > 0) {
    await Promise.all(
      pending.map(async (submission) => {
        if (!submission.photo_path) return
        try {
          const { data, error } = await storage.storage
            .from(STORY_SUBMISSIONS_BUCKET)
            .createSignedUrl(submission.photo_path, 60 * 60)
          if (!error && data?.signedUrl) signedUrls.set(submission.id, data.signedUrl)
        } catch (signedUrlError) {
          console.error('Could not sign submission photograph', signedUrlError)
        }
      }),
    )
  }

  const errorMessage = params.error ? errorMessages[params.error] : undefined

  return (
    <div>
      <header>
        <p className="eyebrow">Our Stories</p>
        <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
          Story submissions
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Every story sent through the public Share your story form arrives here first. Approve a
          submission to turn it into a private draft you can edit and publish, or reject it with a
          note for the record.
        </p>
      </header>

      {params.rejected && (
        <p
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-forest-mid/25 bg-white p-4 text-sm text-forest-deep"
        >
          <CircleCheck size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
          The submission has been marked as rejected. It will not be published.
        </p>
      )}
      {errorMessage && (
        <p
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-white p-4 text-sm text-destructive"
        >
          <CircleAlert size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
          {errorMessage}
        </p>
      )}

      <section aria-labelledby="pending-submissions-heading" className="mt-8">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="pending-submissions-heading"
            className="font-serif text-2xl font-bold text-forest-deep"
          >
            Waiting for review
          </h2>
          <span className="inline-flex min-w-6 justify-center rounded-full bg-forest px-2 py-0.5 text-xs font-bold text-cream">
            {pending.length}
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-cream text-forest-mid">
              <Inbox size={22} aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-serif text-xl font-bold text-forest-deep">
              The inbox is empty
            </h3>
            <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">
              There are no stories waiting for review. New submissions from the website will show
              up here.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-6">
            {pending.map((submission) => {
              const signedUrl = signedUrls.get(submission.id)
              const extraRelationship = submission.relationship?.trim()
              return (
                <article
                  key={submission.id}
                  className="rounded-2xl border border-line border-t-[3px] border-t-terracotta bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-terracotta-dark/40 bg-cream px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-terracotta-dark">
                      Awaiting review
                    </span>
                    <span className="text-xs text-ink-soft">
                      Received {formatDate(String(submission.created_at).slice(0, 10))}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
                    <div className="min-w-0">
                      <h3 className="font-serif text-2xl font-bold leading-snug text-forest-deep">
                        {submission.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink">
                        <span className="font-semibold text-forest-deep">
                          {submission.full_name}
                        </span>{' '}
                        · {relationshipLabel(submission.relationship_key)}
                        {extraRelationship && extraRelationship.length > 2
                          ? ` · ${extraRelationship}`
                          : ''}
                      </p>
                      <p className="mt-1 text-sm">
                        <a
                          href={`mailto:${submission.email}`}
                          className="inline-flex items-center gap-1.5 font-medium text-forest underline-offset-4 hover:underline"
                        >
                          <Mail size={14} aria-hidden="true" />
                          {submission.email}
                        </a>
                      </p>

                      {submission.excerpt && (
                        <div className="mt-4 rounded-xl border border-line bg-cream p-4">
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                            Short summary
                          </p>
                          <p className="mt-1.5 text-[15px] leading-relaxed text-ink">
                            {submission.excerpt}
                          </p>
                        </div>
                      )}

                      <div className="mt-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                          Story
                        </p>
                        <div
                          tabIndex={0}
                          aria-label={`Full story submitted by ${submission.full_name}`}
                          className="mt-2 max-h-[26rem] overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-cream p-4 text-[15px] leading-relaxed text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-mid"
                        >
                          {submission.body}
                        </div>
                      </div>
                    </div>

                    <div>
                      {submission.photo_path ? (
                        signedUrl ? (
                          <figure>
                            <a
                              href={signedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block overflow-hidden rounded-xl border border-line bg-cream-deep"
                            >
                              {/* Signed, short-lived URL from private storage */}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={signedUrl}
                                alt={`Photograph submitted by ${submission.full_name}`}
                                className="aspect-[4/3] w-full object-cover"
                              />
                            </a>
                            <figcaption className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
                              <ExternalLink size={13} aria-hidden="true" />
                              Submitted photograph — opens full size in a new tab.
                            </figcaption>
                          </figure>
                        ) : (
                          <p className="rounded-xl border border-dashed border-line bg-cream p-4 text-sm text-ink-soft">
                            A photograph was submitted, but it could not be previewed right now.
                          </p>
                        )
                      ) : (
                        <p className="rounded-xl border border-dashed border-line bg-cream p-4 text-sm text-ink-soft">
                          No photograph was included with this submission.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5 border-t border-line pt-5 lg:grid-cols-2 lg:items-start">
                    <form action={approveSubmission}>
                      <input type="hidden" name="submissionId" value={submission.id} />
                      <button type="submit" className="btn btn-primary btn-sm">
                        <CircleCheck size={15} aria-hidden="true" />
                        Approve &amp; create draft story
                      </button>
                      <p className="form-hint max-w-md">
                        Creates a private draft pre-filled with this story
                        {submission.photo_path ? ' and its photograph' : ''}. You can edit the
                        details and publish it to Our Stories when ready.
                      </p>
                    </form>

                    <form action={rejectSubmission} className="grid gap-2.5">
                      <input type="hidden" name="submissionId" value={submission.id} />
                      <div>
                        <label htmlFor={`notes-${submission.id}`} className="form-label">
                          Note for the record{' '}
                          <span className="font-normal text-ink-soft">(optional)</span>
                        </label>
                        <input
                          id={`notes-${submission.id}`}
                          name="admin_notes"
                          type="text"
                          maxLength={2000}
                          className="form-input"
                          placeholder="Why is this story not being published?"
                        />
                      </div>
                      <button type="submit" className={`${dangerButton} w-fit`}>
                        <CircleX size={15} aria-hidden="true" />
                        Reject submission
                      </button>
                    </form>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {reviewed.length > 0 && (
        <section aria-labelledby="reviewed-submissions-heading" className="mt-10">
          <h2
            id="reviewed-submissions-heading"
            className="font-serif text-2xl font-bold text-forest-deep"
          >
            Reviewed submissions
          </h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-cream text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                  <th scope="col" className="px-5 py-3.5">
                    Submission
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Decision
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Reviewed
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Story
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviewed.map((submission) => (
                  <tr key={submission.id} className="border-b border-line align-top last:border-b-0">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-forest-deep">{submission.title}</p>
                      <p className="mt-0.5 text-xs text-ink-soft">{submission.full_name}</p>
                      {submission.admin_notes && (
                        <p className="mt-1.5 text-xs text-ink-soft">
                          Note: {submission.admin_notes}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {submission.status === 'approved' ? (
                        <span className="inline-flex items-center rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-cream">
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-line bg-cream px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                          Rejected
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-ink-soft">
                      {submission.reviewed_at
                        ? formatDate(String(submission.reviewed_at).slice(0, 10))
                        : '—'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {submission.published_story_id ? (
                        <Link
                          href={`/admin/stories/${submission.published_story_id}`}
                          className="link-arrow justify-end text-sm"
                        >
                          Open story
                        </Link>
                      ) : (
                        <span className="text-ink-soft">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
