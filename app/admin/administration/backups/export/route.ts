import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { logActivity } from '@/lib/admin/server'
import { BACKUP_TABLES } from '@/lib/admin/constants'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const session = await getAdminSession()
  if (!session || !session.user || !session.can('backups.manage')) {
    return NextResponse.json({ error: 'Not authorised' }, { status: 403 })
  }

  const admin = createAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'Storage is not configured' }, { status: 503 })
  }

  const id = new URL(request.url).searchParams.get('id')
  let label = 'Live content export'
  const tables: Record<string, unknown[]> = {}

  try {
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) {
        return NextResponse.json({ error: 'Invalid backup id' }, { status: 400 })
      }
      const { data: backup } = await admin
        .from('content_backups')
        .select('id, label, payload, created_at')
        .eq('id', id)
        .maybeSingle()
      if (!backup) return NextResponse.json({ error: 'Backup not found' }, { status: 404 })
      label = String(backup.label)
      const payload = (backup.payload ?? {}) as Record<string, unknown[]>
      for (const table of BACKUP_TABLES) tables[table] = payload[table] ?? []
    } else {
      for (const table of BACKUP_TABLES) {
        const { data, error } = await admin.from(table).select('*')
        if (error) throw error
        tables[table] = data ?? []
      }
    }
  } catch (error) {
    console.error('Content export failed', error)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }

  await logActivity(admin, session.user.id, 'backup.export', 'content_backups', id ?? null, { label })

  const filename = `library-content-${new Date().toISOString().slice(0, 10)}.json`
  return new NextResponse(
    JSON.stringify({ exportedAt: new Date().toISOString(), label, tables }, null, 2),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    },
  )
}
