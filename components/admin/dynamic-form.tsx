'use client'

import { useActionState, useState, useTransition, type FormEvent } from 'react'
import { LoaderCircle, Save } from 'lucide-react'
import { saveEntityAction } from '@/app/admin/(dashboard)/actions/entities'
import { saveContentAction } from '@/app/admin/(dashboard)/actions/content'
import { prepareFieldUploads } from '@/app/admin/(dashboard)/actions/uploads'
import {
  documentMimeForFile,
  imageMimeForFile,
  linesToText,
  pairsToLines,
  type FieldDef,
  type FieldOption,
} from '@/lib/admin/fields'
import type { EntityFormState } from '@/lib/admin/records'
import { createClient } from '@/lib/supabase/client'

const initialState: EntityFormState = { status: 'idle' }

type DynamicFormProps = {
  mode: 'entity' | 'content'
  kindKey: string
  fields: FieldDef[]
  values: Record<string, string | boolean>
  rawValues?: Record<string, unknown>
  optionSets?: Record<string, FieldOption[]>
  recordId?: string
  returnTo: string
  submitLabel?: string
  hiddenFields?: Record<string, string>
}

function toDatetimeLocal(value: string) {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return value
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 16)
}

function fieldValue(
  field: FieldDef,
  values: Record<string, string | boolean>,
  rawValues?: Record<string, unknown>,
): string {
  if (field.type === 'lines') return linesToText(rawValues?.[field.name] ?? values[field.name])
  if (field.type === 'pairs') {
    return pairsToLines(rawValues?.[field.name] ?? values[field.name], field.pairKeys ?? ['value', 'label'])
  }
  if (field.type === 'datetime') return toDatetimeLocal(String(values[field.name] ?? ''))
  if (field.type === 'date') return String(values[field.name] ?? '').slice(0, 10)
  return String(values[field.name] ?? '')
}

export function DynamicForm({
  mode,
  kindKey,
  fields,
  values,
  rawValues,
  optionSets,
  recordId,
  returnTo,
  submitLabel = 'Save changes',
  hiddenFields,
}: DynamicFormProps) {
  const [state, formAction, actionPending] = useActionState(async (prev: EntityFormState, formData: FormData) => {
    if (mode === 'content') return saveContentAction(kindKey, prev, formData)
    return saveEntityAction(kindKey, prev, formData)
  }, initialState)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isSubmitting, startTransition] = useTransition()
  const pending = uploading || isSubmitting || actionPending

  /**
   * Uploads chosen files straight to Storage with short-lived signed URLs, then
   * submits their object paths with the form so large photographs and documents
   * never travel inside the Server Action body.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    const formData = new FormData(form)
    setUploadError(null)

    const chosen: { field: FieldDef; file: File }[] = []
    for (const field of fields) {
      if (field.type !== 'image' && field.type !== 'file') continue
      const input = form.elements.namedItem(field.name) as HTMLInputElement | null
      const file = input?.files?.[0]
      if (!file || file.size === 0) continue
      chosen.push({ field, file })
      formData.delete(field.name)
    }

    if (chosen.length === 0) {
      startTransition(() => formAction(formData))
      return
    }

    const mimeFor = (field: FieldDef, file: File) =>
      field.type === 'image' ? imageMimeForFile(file) : documentMimeForFile(file)

    setUploading(true)
    try {
      const prepared = await prepareFieldUploads(
        mode,
        kindKey,
        chosen.map(({ field, file }) => ({
          name: field.name,
          type: mimeFor(field, file),
          size: file.size,
        })),
      )
      if (!prepared.ok) {
        setUploadError(prepared.message)
        return
      }

      const supabase = createClient()
      for (const [index, { field, file }] of chosen.entries()) {
        const target = prepared.targets[index]
        const { error } = await supabase.storage
          .from(target.bucket)
          .uploadToSignedUrl(target.path, target.token, file, {
            contentType: mimeFor(field, file),
            cacheControl: '31536000',
          })
        if (error) {
          setUploadError(`We could not upload “${file.name}”. Check your connection and try again.`)
          return
        }
        formData.set(`upload_${field.name}`, target.path)
        formData.delete(`remove_${field.name}`)
      }

      startTransition(() => formAction(formData))
    } catch (error) {
      console.error('File upload failed', error)
      setUploadError('We could not upload that file right now. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const errors = state.fieldErrors ?? {}

  return (
    <form onSubmit={handleSubmit} className="grid gap-5" noValidate>
      {recordId && <input type="hidden" name="id" value={recordId} />}
      <input type="hidden" name="returnTo" value={returnTo} />
      {hiddenFields &&
        Object.entries(hiddenFields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}

      {uploadError && (
        <p className="admin-flash" data-tone="error" role="alert">
          {uploadError}
        </p>
      )}

      {state.status === 'error' && state.message && (
        <p className="admin-flash" data-tone="error" role="alert">
          {state.message}
        </p>
      )}

      <div className="admin-field-grid">
        {fields.map((field) => {
          if (field.readOnly) return null
          const id = `field-${field.name}`
          const value = fieldValue(field, values, rawValues)
          const error = errors[field.name]
          const spanClass = field.width === 'half' ? '' : 'admin-field-span'
          const options = field.options?.length
            ? field.options
            : field.optionsFrom
              ? optionSets?.[field.optionsFrom] ?? []
              : []

          return (
            <div key={field.name} className={spanClass}>
              {field.type === 'checkbox' ? (
                <label htmlFor={id} className="admin-check">
                  <input
                    id={id}
                    name={field.name}
                    type="checkbox"
                    defaultChecked={Boolean(values[field.name])}
                  />
                  <span>{field.label}</span>
                </label>
              ) : (
                <label htmlFor={id} className="admin-label">
                  {field.label}
                  {field.required && <span aria-hidden="true"> *</span>}
                </label>
              )}

              {field.type !== 'checkbox' && (
                <>
                  {field.type === 'textarea' || field.type === 'lines' || field.type === 'pairs' ? (
                    <textarea
                      id={id}
                      name={field.name}
                      rows={field.rows ?? (field.type === 'pairs' ? 4 : 6)}
                      defaultValue={value}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      className="admin-textarea"
                      aria-invalid={error ? 'true' : undefined}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      id={id}
                      name={field.name}
                      defaultValue={value}
                      className="admin-select"
                      aria-invalid={error ? 'true' : undefined}
                    >
                      <option value="">
                        {field.optionsFrom ? '— None —' : '— Choose —'}
                      </option>
                      {options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'image' || field.type === 'file' ? (
                    <div className="grid gap-2">
                      <input type="hidden" name={`current_${field.name}`} value={value} />
                      {field.type === 'image' && value ? (
                        <img
                          src={value}
                          alt="Current upload"
                          className="admin-thumb-lg"
                          loading="lazy"
                        />
                      ) : null}
                      {field.type === 'file' && value ? (
                        <p className="admin-hint break-all">Current file: {value}</p>
                      ) : null}
                      <input
                        id={id}
                        name={field.name}
                        type="file"
                        accept={
                          field.accept ??
                          (field.type === 'image' ? 'image/jpeg,image/png,image/webp,image/avif' : undefined)
                        }
                        className="admin-input"
                      />
                      {value && (
                        <label className="admin-check">
                          <input type="checkbox" name={`remove_${field.name}`} />
                          <span>
                            Remove {field.type === 'image' ? 'photograph' : 'document'} when saving
                          </span>
                        </label>
                      )}
                    </div>
                  ) : (
                    <input
                      id={id}
                      name={field.name}
                      type={
                        field.type === 'number'
                          ? 'number'
                          : field.type === 'email'
                            ? 'email'
                            : field.type === 'tel'
                              ? 'tel'
                              : field.type === 'date'
                                ? 'date'
                                : field.type === 'datetime'
                                  ? 'datetime-local'
                                  : 'text'
                      }
                      defaultValue={value}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      className="admin-input"
                      aria-invalid={error ? 'true' : undefined}
                    />
                  )}

                  {field.help && !error && <p className="admin-hint">{field.help}</p>}
                  {error && (
                    <p className="admin-error" role="alert">
                      {error}
                    </p>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" className="admin-btn admin-btn-primary" disabled={pending}>
          {pending ? (
            <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
          ) : (
            <Save size={16} aria-hidden="true" />
          )}
          {pending ? 'Saving…' : submitLabel}
        </button>
        <span className="admin-hint">Changes are saved directly to the library database.</span>
      </div>
    </form>
  )
}
