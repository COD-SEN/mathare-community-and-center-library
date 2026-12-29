import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { loadAnalytics, loadContentMetrics, parseRange } from '@/lib/admin/analytics'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function csvCell(value: unknown) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function csvRow(values: unknown[]) {
  return values.map(csvCell).join(',')
}

export async function GET(request: Request) {
  const session = await getAdminSession()
  if (!session || !session.user || !session.can('analytics.view')) {
    return NextResponse.json({ error: 'Not authorised' }, { status: 403 })
  }

  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: 'Database not configured' }, { status: 503 })

  const days = parseRange(new URL(request.url).searchParams.get('days') ?? undefined)
  const [{ overview }, metrics] = await Promise.all([
    loadAnalytics(admin, days),
    loadContentMetrics(admin),
  ])

  const lines: string[] = []
  lines.push(csvRow(['Mathare Community Centre Library — website report']))
  lines.push(csvRow(['Generated', new Date().toISOString(), 'Range (days)', days]))
  lines.push('')
  lines.push(csvRow(['Visitor totals']))
  lines.push(csvRow(['Measure', 'This period', 'Previous period']))
  lines.push(csvRow(['Visitors', overview?.visitors ?? 0, overview?.prev_visitors ?? 0]))
  lines.push(csvRow(['Page views', overview?.views ?? 0, overview?.prev_views ?? 0]))
  lines.push('')
  lines.push(csvRow(['Page views per day']))
  lines.push(csvRow(['Day', 'Views', 'Visitors']))
  for (const entry of overview?.daily ?? []) {
    lines.push(csvRow([entry.day, entry.views, entry.visitors]))
  }
  lines.push('')
  lines.push(csvRow(['Top pages']))
  lines.push(csvRow(['Path', 'Views', 'Visitors']))
  for (const page of overview?.top_pages ?? []) {
    lines.push(csvRow([page.path, page.views, page.visitors]))
  }
  lines.push('')
  lines.push(csvRow(['Traffic sources']))
  lines.push(csvRow(['Source', 'Views']))
  for (const source of overview?.referrers ?? []) {
    lines.push(csvRow([source.source, source.views]))
  }
  lines.push('')
  lines.push(csvRow(['Devices']))
  lines.push(csvRow(['Device', 'Views']))
  for (const device of overview?.devices ?? []) {
    lines.push(csvRow([device.device, device.views]))
  }
  lines.push('')
  lines.push(csvRow(['Content totals']))
  for (const [key, value] of Object.entries(metrics)) {
    lines.push(csvRow([key.replace(/([A-Z])/g, ' $1').trim(), value]))
  }

  const filename = `library-report-${days}-days-${new Date().toISOString().slice(0, 10)}.csv`
  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  })
}
