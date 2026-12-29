'use client'

export function AutoSubmitSelect({
  name,
  defaultValue,
  options,
  label,
  className = 'admin-select',
}: {
  name: string
  defaultValue?: string
  options: { value: string; label: string }[]
  label: string
  className?: string
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue ?? ''}
      aria-label={label}
      className={className}
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
