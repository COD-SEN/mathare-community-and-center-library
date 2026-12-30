'use client'

import { useActionState, useState } from 'react'
import { LoaderCircle, Save } from 'lucide-react'
import { saveEntityAction } from '@/app/admin/(dashboard)/actions/entities'
import { saveContentAction } from '@/app/admin/(dashboard)/actions/content'
import { LocalPhotoPreview } from '@/components/ui/local-photo-preview'
import { runClientAction } from '@/lib/action-client'
import {
  linesToText,
  pairsToLines,
  type FieldDef,
  type FieldOption,
} from '@/lib/admin/fields'
import type { EntityFormState } from '@/lib/admin/records'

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

function ImageFieldControl({
  id,
  name,
  value,
  accept,
}: {
  id: string
  name: string
  value: string
  accept: string
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  return (
    <div className="grid gap-2">
      <input type="hidden" name={`current_${name}`} value={value} />
      {selectedFile ? (
        <LocalPhotoPreview file={selectedFile} className="admin-thumb-lg block" />
      ) : value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Current upload" className="admin-thumb-lg" loading="lazy" />
      ) : null}
      <input
        id={id}
        name={name}
        type="file"
        accept={accept}
        className="admin-input"
        onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
      />
      {value && (
        <label className="admin-check">
          <input type="checkbox" name={`remove_${name}`} />
          <span>Remove photograph when saving</span>
        </label>
      )}
    </div>
  )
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
  const [state, formAction, pending] = useActionState(async (prev: EntityFormState, formData: FormData) => {
    const run =
      mode === 'content'
        ? () => saveContentAction(kindKey, prev, formData)
        : () => saveEntityAction(kindKey, prev, formData)
    return runClientAction(run, {
      status: 'error',
      message: 'We could not reach the server. Check your connection and try again.',
    })
  }, initialState)

  const errors = state.fieldErrors ?? {}

  return (
    <form action={formAction} className="grid gap-5" noValidate>
      {recordId && <input type="hidden" name="id" value={recordId} />}
      <input type="hidden" name="returnTo" value={returnTo} />
      {hiddenFields &&
        Object.entries(hiddenFields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}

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
                  ) : field.type === 'image' ? (
                    <ImageFieldControl
                      id={id}
                      name={field.name}
                      value={value}
                      accept={field.accept ?? 'image/jpeg,image/png,image/webp,image/avif'}
                    />
                  ) : field.type === 'file' ? (
                    <div className="grid gap-2">
                      <input type="hidden" name={`current_${field.name}`} value={value} />
                      {value ? (
                        <p className="admin-hint break-all">Current file: {value}</p>
                      ) : null}
                      <input
                        id={id}
                        name={field.name}
                        type="file"
                        accept={field.accept}
                        className="admin-input"
                      />
                      {value && (
                        <label className="admin-check">
                          <input type="checkbox" name={`remove_${field.name}`} />
                          <span>Remove document when saving</span>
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
