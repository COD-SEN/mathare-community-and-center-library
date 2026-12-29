import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from 'lucide-react'
import { ContentPage } from '@/components/admin/content-page'
import { Card, EmptyState } from '@/components/admin/ui'
import {
  addSlideshowPhotoAction,
  moveSlideshowPhotoAction,
  removeSlideshowPhotoAction,
} from '@/app/admin/(dashboard)/actions/featured'
import { readParams } from '@/lib/admin/page-utils'
import { requireStaff, serviceClient } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Hero Slideshow' }

export default async function AdminHeroSlideshowPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  const session = await requireStaff('/admin/homepage/hero-slideshow')
  const client = serviceClient() ?? session.supabase

  const [slidesResult, availableResult] = await Promise.all([
    client
      .from('media_assets')
      .select('id, url, title, caption, slide_order, status')
      .eq('show_in_slideshow', true)
      .order('slide_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client
      .from('media_assets')
      .select('id, title')
      .eq('status', 'published')
      .eq('show_in_slideshow', false)
      .order('created_at', { ascending: false })
      .limit(100),
  ])

  const slides = slidesResult.data ?? []
  const available = availableResult.data ?? []
  const canManage = session.can('homepage.manage')

  return (
    <ContentPage
      contentKey="homepage.hero"
      basePath="/admin/homepage/hero-slideshow"
      eyebrow="Homepage"
      title="Hero & Slideshow"
      description="Edit the homepage heading, introduction, buttons and approved statistics, then choose and order the photographs in the hero slideshow."
      saved={params.saved === '1'}
      formTitle="Hero content"
    >
      <div className="mb-6 grid gap-5">
        <Card
          title="Slideshow photographs"
          subtitle={`${slides.length} photograph${slides.length === 1 ? '' : 's'} in the homepage slideshow`}
          actions={
            <Link href="/admin/media" className="admin-btn admin-btn-outline admin-btn-sm">
              Open media library
            </Link>
          }
        >
          {slides.length === 0 ? (
            <EmptyState icon={ImagePlus} title="No slideshow photographs yet">
              Add photographs from the media library below. The homepage falls back to featured
              gallery photographs while the slideshow is empty.
            </EmptyState>
          ) : (
            <ul className="grid gap-3">
              {slides.map((slide, index) => (
                <li
                  key={String(slide.id)}
                  className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--admin-border)] p-3"
                >
                  <img
                    src={String(slide.url)}
                    alt=""
                    className="admin-thumb !h-14 !w-20"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[var(--admin-ink)]">{String(slide.title)}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[var(--admin-muted)]">
                      Slide {index + 1} · {String(slide.caption ?? 'No caption')}
                    </p>
                    {slide.status !== 'published' && (
                      <p className="mt-1 text-xs font-medium text-[var(--admin-amber)]">
                        This photograph is not published, so visitors will not see it.
                      </p>
                    )}
                  </div>
                  {canManage && (
                    <div className="flex items-center gap-1">
                      <form action={moveSlideshowPhotoAction}>
                        <input type="hidden" name="id" value={String(slide.id)} />
                        <input type="hidden" name="direction" value="up" />
                        <button
                          type="submit"
                          className="admin-btn admin-btn-ghost admin-btn-sm"
                          aria-label={`Move ${String(slide.title)} earlier in the slideshow`}
                          disabled={index === 0}
                        >
                          <ArrowUp size={14} aria-hidden="true" />
                        </button>
                      </form>
                      <form action={moveSlideshowPhotoAction}>
                        <input type="hidden" name="id" value={String(slide.id)} />
                        <input type="hidden" name="direction" value="down" />
                        <button
                          type="submit"
                          className="admin-btn admin-btn-ghost admin-btn-sm"
                          aria-label={`Move ${String(slide.title)} later in the slideshow`}
                          disabled={index === slides.length - 1}
                        >
                          <ArrowDown size={14} aria-hidden="true" />
                        </button>
                      </form>
                      <form action={removeSlideshowPhotoAction}>
                        <input type="hidden" name="id" value={String(slide.id)} />
                        <button
                          type="submit"
                          className="admin-btn admin-btn-ghost admin-btn-sm text-[var(--admin-danger)]"
                          aria-label={`Remove ${String(slide.title)} from the slideshow`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </form>
                      <Link
                        href={`/admin/media?edit=${String(slide.id)}`}
                        className="admin-btn admin-btn-ghost admin-btn-sm"
                      >
                        Edit
                      </Link>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {canManage && (
          <Card title="Add a photograph to the slideshow" subtitle="Published photographs from the media library">
            {available.length === 0 ? (
              <p className="text-sm text-[var(--admin-muted)]">
                Every published photograph is already in the slideshow, or the media library is
                empty. Upload more photographs in{' '}
                <Link href="/admin/media/upload" className="admin-link">
                  Media Library › Upload Photos
                </Link>
                .
              </p>
            ) : (
              <form action={addSlideshowPhotoAction} className="flex flex-wrap items-end gap-3">
                <div className="min-w-64 flex-1">
                  <label htmlFor="slideshow-photo" className="admin-label">
                    Choose a photograph
                  </label>
                  <select id="slideshow-photo" name="id" className="admin-select" required>
                    {available.map((photo) => (
                      <option key={String(photo.id)} value={String(photo.id)}>
                        {String(photo.title)}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="admin-btn admin-btn-primary">
                  <ImagePlus size={16} aria-hidden="true" />
                  Add to slideshow
                </button>
              </form>
            )}
          </Card>
        )}
      </div>
    </ContentPage>
  )
}
