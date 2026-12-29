// Seeds the dashboard content tables from the existing file-based CMS content
// (programmes and gallery). Safe to run more than once: existing rows are kept.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Client } from 'pg'

function parseEntry(file) {
  const raw = readFileSync(file, 'utf8')
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const data = {}
  let body = ''
  if (match) {
    for (const line of match[1].split('\n')) {
      const idx = line.indexOf(':')
      if (idx === -1) continue
      const key = line.slice(0, idx).trim()
      let value = line.slice(idx + 1).trim()
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1)
      }
      if (value === 'true') value = true
      else if (value === 'false') value = false
      else if (/^\d+$/.test(value)) value = Number(value)
      data[key] = value
    }
    body = match[2].trim()
  }
  return { data, body }
}

const raw = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL
const url = new URL(raw)
url.searchParams.delete('sslmode')
const client = new Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: false } })

try {
  await client.connect()

  // Programmes
  const programmesDir = join(process.cwd(), '.v0-cms/programmes')
  for (const slug of readdirSync(programmesDir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3))) {
    const { data } = parseEntry(join(programmesDir, `${slug}.md`))
    await client.query(
      `insert into public.programmes
        (slug, title, subtitle, description, image_url, image_alt, image_position, icon, status, sort_order)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       on conflict (slug) do nothing`,
      [
        slug,
        data.title,
        data.subtitle ?? '',
        data.description ?? null,
        data.image ?? null,
        data.imageAlt ?? null,
        data.imagePosition ?? null,
        data.icon ?? 'BookOpen',
        data.status ?? 'published',
        Number(data.order ?? 100),
      ],
    )
  }

  // Media album + gallery photographs
  const album = await client.query(
    `insert into public.media_albums (name, slug, description, sort_order)
     values ('Library Gallery', 'library-gallery', 'Photographs from the Mathare Community Centre Library collection.', 1)
     on conflict (slug) do update set name = excluded.name
     returning id`,
  )
  const albumId = album.rows[0].id

  const galleryDir = join(process.cwd(), '.v0-cms/gallery')
  for (const slug of readdirSync(galleryDir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3))) {
    const { data } = parseEntry(join(galleryDir, `${slug}.md`))
    const existing = await client.query(
      'select id from public.media_assets where title = $1 and url = $2 limit 1',
      [data.title, data.image],
    )
    if (existing.rowCount > 0) continue
    const order = Number(data.order ?? 100)
    await client.query(
      `insert into public.media_assets
        (url, title, caption, alt_text, album_id, category, section, status, is_featured, show_in_slideshow, slide_order, sort_order)
       values ($1,$2,$3,$4,$5,$6,'gallery',$7,$8,$8,$9,$9)`,
      [
        data.image,
        data.title,
        data.caption ?? null,
        data.caption ?? data.title,
        albumId,
        data.category ?? 'spaces',
        data.status ?? 'published',
        Boolean(data.featured),
        order,
      ],
    )
  }

  const counts = await client.query(
    `select
       (select count(*) from public.programmes)::int as programmes,
       (select count(*) from public.media_assets)::int as media,
       (select count(*) from public.story_categories)::int as categories`,
  )
  console.log('Seeded content:', counts.rows[0])
} catch (error) {
  console.error('Seed failed:', error.message)
  process.exitCode = 1
} finally {
  await client.end()
}
