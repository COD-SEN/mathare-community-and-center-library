'use client'

import Link from 'next/link'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { CircleAlert, CircleCheck, LoaderCircle, Mail, Send } from 'lucide-react'
import {
  buildEnquiryMailto,
  enquirySchema,
  enquiryTopics,
  type EnquiryTopic,
} from '@/lib/enquiry'
import { site } from '@/lib/site'

type FieldErrors = Partial<
  Record<'topic' | 'name' | 'email' | 'phone' | 'message' | 'consent', string>
>

type FormValues = {
  topic: EnquiryTopic
  name: string
  email: string
  phone: string
  message: string
  consent: boolean
}

type Status =
  | { kind: 'idle' }
  | { kind: 'success'; message: string }
  | { kind: 'fallback'; message: string; mailto: string }
  | { kind: 'error'; message: string }

function emptyValues(topic: EnquiryTopic): FormValues {
  return { topic, name: '', email: '', phone: '', message: '', consent: false }
}

export function ContactForm({ initialTopic }: { initialTopic: EnquiryTopic }) {
  const [values, setValues] = useState<FormValues>(() => emptyValues(initialTopic))
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [pending, setPending] = useState(false)
  const startedAt = useRef(Date.now())

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const target = event.target
    const name = target.name

    if (target instanceof HTMLInputElement && target.type === 'checkbox') {
      setValues((current) => ({ ...current, [name]: target.checked }))
    } else {
      setValues((current) => ({ ...current, [name]: target.value }))
    }

    setFieldErrors((current) => {
      const key = name as keyof FieldErrors
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  function resetForm() {
    setValues(emptyValues(initialTopic))
    setFieldErrors({})
    setStatus({ kind: 'idle' })
    startedAt.current = Date.now()
  }

  /** Moves keyboard focus to the first field that failed validation. */
  function focusFirstError(errors: FieldErrors) {
    const order = ['name', 'email', 'phone', 'message', 'consent'] as const
    const first = order.find((key) => errors[key])
    if (!first) return
    window.requestAnimationFrame(() => document.getElementById(first)?.focus())
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const formData = new FormData(event.currentTarget)
    const payload = {
      topic: values.topic,
      name: values.name,
      email: values.email,
      phone: values.phone,
      message: values.message,
      consent: values.consent,
      website: String(formData.get('website') ?? ''),
      startedAt: startedAt.current,
    }

    const parsed = enquirySchema.safeParse(payload)
    if (!parsed.success) {
      const errors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '') as keyof FieldErrors
        if (key && !errors[key]) errors[key] = issue.message
      }
      setFieldErrors(errors)
      setStatus({ kind: 'error', message: 'Please check the highlighted fields and try again.' })
      focusFirstError(errors)
      return
    }

    setFieldErrors({})
    setStatus({ kind: 'idle' })
    setPending(true)

    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })

      const result = (await response.json().catch(() => null)) as {
        ok?: boolean
        code?: string
        message?: string
        fieldErrors?: FieldErrors
      } | null

      if (response.ok && result?.ok) {
        setStatus({
          kind: 'success',
          message: result.message ?? 'Thank you — your message has been sent to the library team.',
        })
        setValues(emptyValues(values.topic))
        startedAt.current = Date.now()
        return
      }

      if (result?.code === 'not_configured') {
        setStatus({
          kind: 'fallback',
          message:
            result.message ??
            `Online message delivery is not set up yet. Please email ${site.email} or call ${site.phone}.`,
          mailto: buildEnquiryMailto({
            topic: values.topic,
            name: values.name,
            email: values.email,
            phone: values.phone,
            message: values.message,
          }),
        })
        return
      }

      if (result?.fieldErrors) {
        setFieldErrors(result.fieldErrors)
        focusFirstError(result.fieldErrors)
      }
      setStatus({
        kind: 'error',
        message:
          result?.message ??
          `We could not send your message right now. Please try again, or email ${site.email}.`,
      })
    } catch {
      setStatus({
        kind: 'error',
        message: `We could not reach the message service. Please check your connection and try again, or email ${site.email}.`,
      })
    } finally {
      setPending(false)
    }
  }

  const nameInvalid = Boolean(fieldErrors.name)
  const emailInvalid = Boolean(fieldErrors.email)
  const phoneInvalid = Boolean(fieldErrors.phone)
  const messageInvalid = Boolean(fieldErrors.message)
  const consentInvalid = Boolean(fieldErrors.consent)

  return (
    <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      <h2 className="font-serif text-2xl font-bold text-forest-deep sm:text-3xl">
        Send a message
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        Use this form for general enquiries, visits, programmes, volunteering, partnerships or
        donations.
      </p>

      {status.kind === 'success' ? (
        <div role="status" className="mt-6 rounded-xl border border-forest-mid/25 bg-cream p-6">
          <span className="grid size-11 place-items-center rounded-full bg-forest text-cream">
            <CircleCheck size={22} aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-serif text-xl font-bold text-forest-deep">
            Thank you — your message has been received.
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{status.message}</p>
          <button type="button" className="btn btn-outline btn-sm mt-5" onClick={resetForm}>
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-5">
          {status.kind === 'error' && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-cream p-4 text-sm leading-relaxed text-destructive"
            >
              <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <p>{status.message}</p>
            </div>
          )}

          {status.kind === 'fallback' && (
            <div role="status" className="rounded-lg border border-terracotta-dark bg-cream p-4 sm:p-5">
              <p className="flex items-start gap-2 text-sm font-semibold text-forest-deep">
                <CircleAlert size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta-dark" />
                Online delivery is not set up yet
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{status.message}</p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a href={status.mailto} className="btn btn-primary btn-sm">
                  <Mail size={15} aria-hidden="true" />
                  Open email app with this message
                </a>
                <a href={`mailto:${site.email}`} className="link-arrow break-all text-sm">
                  {site.email}
                </a>
                <a href={site.phoneHref} className="link-arrow text-sm">
                  {site.phone}
                </a>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                Your message has been kept in the form so you can send it from your own email
                app. Nothing has been sent yet.
              </p>
            </div>
          )}

          <div>
            <label htmlFor="topic" className="form-label">
              What is your message about?
            </label>
            <select
              id="topic"
              name="topic"
              value={values.topic}
              onChange={handleChange}
              className="form-input"
            >
              {enquiryTopics.map((topic) => (
                <option key={topic.value} value={topic.value}>
                  {topic.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="form-label">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={values.name}
                onChange={handleChange}
                className="form-input"
                placeholder="Your name"
                aria-invalid={nameInvalid ? true : undefined}
                aria-describedby={nameInvalid ? 'name-error' : undefined}
              />
              {nameInvalid && (
                <p id="name-error" className="form-error">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                maxLength={254}
                value={values.email}
                onChange={handleChange}
                className="form-input"
                placeholder="you@example.com"
                aria-invalid={emailInvalid ? true : undefined}
                aria-describedby={emailInvalid ? 'email-error' : undefined}
              />
              {emailInvalid && (
                <p id="email-error" className="form-error">
                  {fieldErrors.email}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="phone" className="form-label">
              Phone number{' '}
              <span className="font-normal text-ink-soft">(optional)</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={30}
              value={values.phone}
              onChange={handleChange}
              className="form-input"
              placeholder="+254 700 000 000"
              aria-invalid={phoneInvalid ? true : undefined}
              aria-describedby={phoneInvalid ? 'phone-error' : undefined}
            />
            {phoneInvalid && (
              <p id="phone-error" className="form-error">
                {fieldErrors.phone}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="message" className="form-label">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={6}
              required
              maxLength={3000}
              value={values.message}
              onChange={handleChange}
              className="form-input"
              placeholder="Tell us how the library can help"
              aria-invalid={messageInvalid ? true : undefined}
              aria-describedby={messageInvalid ? 'message-error' : 'message-hint'}
            />
            {messageInvalid ? (
              <p id="message-error" className="form-error">
                {fieldErrors.message}
              </p>
            ) : (
              <p id="message-hint" className="form-hint">
                Please do not include payment details or sensitive personal information.
              </p>
            )}
          </div>

          <div className="flex items-start gap-3">
            <input
              id="consent"
              name="consent"
              type="checkbox"
              checked={values.consent}
              onChange={handleChange}
              className="mt-1 size-4 shrink-0 accent-[var(--forest)]"
              aria-invalid={consentInvalid ? true : undefined}
              aria-describedby={consentInvalid ? 'consent-error' : 'consent-hint'}
            />
            <div>
              <label htmlFor="consent" className="text-sm leading-relaxed text-ink">
                I agree that the library may use my details to reply to this message.
              </label>
              <p id="consent-hint" className="form-hint">
                Read our{' '}
                <Link href="/privacy" className="font-medium text-forest underline">
                  Privacy Policy
                </Link>
                .
              </p>
              {consentInvalid && (
                <p id="consent-error" className="form-error">
                  {fieldErrors.consent}
                </p>
              )}
            </div>
          </div>

          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="website">Leave this field blank</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <button type="submit" className="btn btn-primary w-full sm:w-fit" disabled={pending}>
            {pending ? (
              <LoaderCircle size={17} className="spin" aria-hidden="true" />
            ) : (
              <Send size={16} aria-hidden="true" />
            )}
            {pending ? 'Sending…' : 'Send message'}
          </button>
        </form>
      )}
    </div>
  )
}
