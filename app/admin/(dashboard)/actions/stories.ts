'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireStaff, serviceClient, logActivity, revalidatePaths } from '@/lib/admin/server'
import { removePublicImages } from '@/lib/admin'

const UUID = /^[0-9a-f-]{36}$/i

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function safeReturn(value: string, fallback = '/admin/stories') {
  return value.startsWith('/admin') && !value.startsWith('//') ? value : fallback
}

function revalidateStoryPaths(slug?: string | null) {
  revalidatePaths(['/', '/stories', '/admin', '/admin/stories', '/admin/submissions', '/admin/homepage/featured'])
  if (slug) revalidatePaths([`/stories/${slug}`])
}

export async function setStoryStatusAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'))
  const session = await requireStaff(returnTo)
  const status = formString(formData, 'status')
  const id = formString(formData, 'id')
  if (!['draft', 'published', 'archived'].includes(status) || !UUID.test(id)) return

  const needed = status === 'draft' ? 'stories.edit' : 'stories.publish'
  if (!session.can(needed)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: story } = await admin.from('stories').select('id, slug, title, status').eq('id', id).maybeSingle()
  if (!story) return

  if (status === 'published') {
    const { data: full } = await admin.from('stories').select('excerpt, body').eq('id', id).maybeSingle()
    if (!full || String(full.excerpt ?? '').length < 20 || String(full.body ?? '').length < 50) {
      redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}error=incomplete`)
    }
  }

  const update: Record<string, unknown> = { status }
  if (status !== 'published') update.is_featured = false

  const { error } = await admin.from('stories').update(update).eq('id', id)
  if (error) {
    console.error('Could not change story status', error)
    redirect(`${returnTo}?error=status_failed`)
  }

  await logActivity(admin, session.user.id, `stories.${status}`, 'stories', id, {
    title: story.title,
    from: story.status,
    to: status,
  })
  revalidateStoryPaths(story.slug as string)
  redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}updated=1`)
}

export async function setStoryFeaturedAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'))
  const session = await requireStaff(returnTo)
  if (!session.can('stories.publish')) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: story } = await admin
    .from('stories')
    .select('id, slug, title, status, is_featured')
    .eq('id', id)
    .maybeSingle()
  if (!story) return

  if (story.is_featured) {
    const { error } = await admin.from('stories').update({ is_featured: false }).eq('id', id)
    if (error) console.error('Could not unfeature story', error)
    await logActivity(admin, session.user.id, 'stories.unfeature', 'stories', id, { title: story.title })
  } else {
    if (story.status !== 'published') {
      redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}error=feature_needs_published`)
    }
    // Clear the previous featured story first so the single-featured index stays valid.
    const { error: clearError } = await admin
      .from('stories')
      .update({ is_featured: false })
      .eq('is_featured', true)
    if (clearError) console.error('Could not clear featured story', clearError)
    const { error } = await admin.from('stories').update({ is_featured: true }).eq('id', id)
    if (error) {
      console.error('Could not feature story', error)
      redirect(`${returnTo}?error=feature_failed`)
    }
    await logActivity(admin, session.user.id, 'stories.feature', 'stories', id, { title: story.title })
  }

  revalidateStoryPaths(story.slug as string)
  redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}updated=1`)
}

export async function toggleStoryHomepageAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'))
  const session = await requireStaff(returnTo)
  if (!session.can('stories.publish')) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: story } = await admin
    .from('stories')
    .select('id, slug, title, show_on_homepage')
    .eq('id', id)
    .maybeSingle()
  if (!story) return

  const nextValue = !story.show_on_homepage
  const { error } = await admin
    .from('stories')
    .update({ show_on_homepage: nextValue, ...(nextValue ? {} : { homepage_order: 0 }) })
    .eq('id', id)
  if (error) {
    console.error('Could not update homepage placement', error)
    return
  }

  await logActivity(
    admin,
    session.user.id,
    nextValue ? 'stories.show_on_homepage' : 'stories.hide_from_homepage',
    'stories',
    id,
    { title: story.title },
  )
  revalidateStoryPaths(story.slug as string)
}

export async function setStoryCategoryAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'))
  const session = await requireStaff(returnTo)
  if (!session.can('stories.edit')) return

  const id = formString(formData, 'id')
  const categoryId = formString(formData, 'categoryId').trim()
  if (!UUID.test(id)) return
  if (categoryId && !UUID.test(categoryId)) return

  const admin = serviceClient()
  if (!admin) return

  const { error } = await admin
    .from('stories')
    .update({ category_id: categoryId || null })
    .eq('id', id)
  if (error) {
    console.error('Could not set story category', error)
    return
  }

  await logActivity(admin, session.user.id, 'stories.set_category', 'stories', id, { categoryId: categoryId || null })
  revalidateStoryPaths()
}

export async function moveHomepageStoryAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'))
  const session = await requireStaff(returnTo)
  if (!session.can('stories.publish')) return

  const id = formString(formData, 'id')
  const direction = formString(formData, 'direction') === 'up' ? -1 : 1
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { data } = await admin
    .from('stories')
    .select('id, homepage_order, publication_date')
    .eq('status', 'published')
    .eq('show_on_homepage', true)
    .order('homepage_order', { ascending: true })
    .order('publication_date', { ascending: false })

  const list = [...(data ?? [])]
  const index = list.findIndex((row) => String(row.id) === id)
  const neighbour = index + direction
  if (index === -1 || neighbour < 0 || neighbour >= list.length) return

  const [moved] = list.splice(index, 1)
  list.splice(neighbour, 0, moved)

  for (let position = 0; position < list.length; position += 1) {
    const target = list[position]
    const nextOrder = position + 1
    if (Number(target.homepage_order) === nextOrder) continue
    await admin.from('stories').update({ homepage_order: nextOrder }).eq('id', String(target.id))
  }

  await logActivity(admin, session.user.id, 'stories.reorder_homepage', 'stories', id)
  revalidateStoryPaths()
}

export async function deleteStoryAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'))
  const session = await requireStaff(returnTo)
  if (!session.can('stories.delete')) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: row } = await admin
    .from('stories')
    .select('id, slug, title, cover_image_url, story_photos ( image_url )')
    .eq('id', id)
    .maybeSingle()
  if (!row) {
    redirect(`${returnTo}?error=notfound`)
  }

  const { error } = await admin.from('stories').delete().eq('id', id)
  if (error) {
    console.error('Could not delete story', error)
    redirect(`${returnTo}?error=delete_failed`)
  }

  const photos = (row.story_photos ?? []) as { image_url: string }[]
  await removePublicImages(admin, [row.cover_image_url as string | null, ...photos.map((photo) => photo.image_url)])

  await logActivity(admin, session.user.id, 'stories.delete', 'stories', id, { title: row.title })
  revalidateStoryPaths(row.slug as string)
  redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}deleted=1`)
}

export async function requestSubmissionInfoAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'), '/admin/submissions')
  const session = await requireStaff(returnTo)
  if (!session.can('submissions.review')) return

  const id = formString(formData, 'id')
  const message = formString(formData, 'message').trim().slice(0, 2000)
  if (!UUID.test(id) || message.length < 5) {
    redirect(`${returnTo}?error=info_failed`)
  }

  const admin = serviceClient()
  if (!admin) return

  const { data: submission } = await admin
    .from('story_submissions')
    .select('id, title, status')
    .eq('id', id)
    .maybeSingle()
  if (!submission || submission.status !== 'pending') {
    redirect(`${returnTo}?error=notfound`)
  }

  const { error } = await admin
    .from('story_submissions')
    .update({
      information_requested: message,
      reviewed_by: session.user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('status', 'pending')
  if (error) {
    console.error('Could not request submission information', error)
    redirect(`${returnTo}?error=info_failed`)
  }

  await logActivity(admin, session.user.id, 'submissions.request_info', 'story_submissions', id, {
    title: submission.title,
  })
  revalidatePath('/admin/submissions')
  revalidatePath('/admin')
  redirect(`${returnTo}?requested=1`)
}

export async function archiveSubmissionAction(formData: FormData) {
  const returnTo = safeReturn(formString(formData, 'returnTo'), '/admin/submissions')
  const session = await requireStaff(returnTo)
  if (!session.can('submissions.review')) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: submission } = await admin
    .from('story_submissions')
    .select('id, title')
    .eq('id', id)
    .maybeSingle()
  if (!submission) return

  const { error } = await admin
    .from('story_submissions')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', id)
  if (error) {
    console.error('Could not archive submission', error)
    return
  }

  await logActivity(admin, session.user.id, 'submissions.archive', 'story_submissions', id, {
    title: submission.title,
  })
  revalidatePath('/admin/submissions')
  revalidatePath('/admin')
}
