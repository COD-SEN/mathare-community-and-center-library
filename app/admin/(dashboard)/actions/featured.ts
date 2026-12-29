'use server'

import { requireStaff, serviceClient, logActivity, revalidatePaths } from '@/lib/admin/server'

const UUID = /^[0-9a-f-]{36}$/i

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function revalidateSite() {
  revalidatePaths(['/', '/gallery', '/admin', '/admin/homepage/hero-slideshow', '/admin/homepage/featured'])
}

async function orderedSlideshow(
  admin: NonNullable<ReturnType<typeof serviceClient>>,
) {
  const { data } = await admin
    .from('media_assets')
    .select('id, slide_order')
    .eq('show_in_slideshow', true)
    .order('slide_order', { ascending: true })
    .order('created_at', { ascending: true })
  return data ?? []
}

export async function addSlideshowPhotoAction(formData: FormData) {
  const session = await requireStaff('/admin/homepage/hero-slideshow')
  if (!session.can('homepage.manage')) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const slides = await orderedSlideshow(admin)
  const maxOrder = slides.reduce((max, slide) => Math.max(max, Number(slide.slide_order ?? 0)), 0)
  const { error } = await admin
    .from('media_assets')
    .update({ show_in_slideshow: true, slide_order: maxOrder + 1 })
    .eq('id', id)
  if (error) {
    console.error('Could not add slideshow photograph', error)
    return
  }

  await logActivity(admin, session.user.id, 'homepage.slideshow_add', 'media_assets', id)
  revalidateSite()
}

export async function removeSlideshowPhotoAction(formData: FormData) {
  const session = await requireStaff('/admin/homepage/hero-slideshow')
  if (!session.can('homepage.manage')) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { error } = await admin
    .from('media_assets')
    .update({ show_in_slideshow: false, slide_order: 100 })
    .eq('id', id)
  if (error) {
    console.error('Could not remove slideshow photograph', error)
    return
  }

  await logActivity(admin, session.user.id, 'homepage.slideshow_remove', 'media_assets', id)
  revalidateSite()
}

export async function moveSlideshowPhotoAction(formData: FormData) {
  const session = await requireStaff('/admin/homepage/hero-slideshow')
  if (!session.can('homepage.manage')) return

  const id = formString(formData, 'id')
  const direction = formString(formData, 'direction') === 'up' ? -1 : 1
  if (!UUID.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const slides = [...(await orderedSlideshow(admin))]
  const index = slides.findIndex((slide) => String(slide.id) === id)
  const neighbour = index + direction
  if (index === -1 || neighbour < 0 || neighbour >= slides.length) return

  const [moved] = slides.splice(index, 1)
  slides.splice(neighbour, 0, moved)

  for (let position = 0; position < slides.length; position += 1) {
    const target = slides[position]
    const nextOrder = position + 1
    if (Number(target.slide_order) === nextOrder) continue
    await admin.from('media_assets').update({ slide_order: nextOrder }).eq('id', String(target.id))
  }

  await logActivity(admin, session.user.id, 'homepage.slideshow_reorder', 'media_assets', id)
  revalidateSite()
}
