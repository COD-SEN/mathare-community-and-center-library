import { DynamicForm } from '@/components/admin/dynamic-form'
import { Card, Flash, PageHeader } from '@/components/admin/ui'
import { getContentDef } from '@/lib/admin/content-defs'
import { recordToFormValues } from '@/lib/admin/records'
import { requireStaff, serviceClient } from '@/lib/admin/server'
import { withDefaults } from '@/lib/cms/defaults'

type ContentPageProps = {
  contentKey: string
  basePath: string
  title: string
  eyebrow?: string
  description?: string
  saved?: boolean
  children?: React.ReactNode
  headerActions?: React.ReactNode
  formTitle?: string
  formSubtitle?: string
}

export async function ContentPage({
  contentKey,
  basePath,
  title,
  eyebrow,
  description,
  saved,
  children,
  headerActions,
  formTitle,
  formSubtitle,
}: ContentPageProps) {
  const def = getContentDef(contentKey)
  if (!def) return <Flash tone="error">Unknown content section.</Flash>

  const session = await requireStaff(basePath)
  if (!session.can(def.capability)) {
    return <Flash tone="error">Your role does not have permission to edit this section.</Flash>
  }

  const client = serviceClient() ?? session.supabase
  const { data } = await client.from('site_content').select('value').eq('key', contentKey).maybeSingle()
  const merged = withDefaults<Record<string, unknown>>(contentKey, data?.value)
  const values = recordToFormValues(def.fields, merged)

  return (
    <>
      <PageHeader
        eyebrow={eyebrow ?? 'Website content'}
        title={title}
        description={description ?? def.description}
        actions={headerActions}
      />

      {saved && <Flash>Changes saved. The public website has been updated.</Flash>}

      {children}

      <Card title={formTitle ?? def.label} subtitle={formSubtitle}>
        <DynamicForm
          mode="content"
          kindKey={contentKey}
          fields={def.fields}
          values={values}
          rawValues={merged}
          returnTo={basePath}
          submitLabel="Save changes"
        />
      </Card>
    </>
  )
}
