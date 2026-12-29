export const GALLERY_CATEGORIES = ['reading', 'digital', 'activities', 'community', 'spaces'] as const
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]

export const GALLERY_CATEGORY_META: Record<GalleryCategory, { label: string; blurb: string }> = {
  reading: { label: 'Reading & literacy', blurb: 'Reading sessions, books and learners' },
  digital: { label: 'Digital skills', blurb: 'Computers, laptops and training' },
  activities: { label: 'Games & activities', blurb: 'Chess, games and group activities' },
  community: { label: 'Community & partners', blurb: 'Volunteers, visitors and supporters' },
  spaces: { label: 'The library & its spaces', blurb: 'The building, signs and shelves' },
}

export type PhotoDimensions = { width: number; height: number }

// Intrinsic pixel sizes of the library's own photographs, so each image can be laid
// out at its original proportions without cropping or upscaling past its resolution.
export const PHOTO_DIMENSIONS: Record<string, PhotoDimensions> = {
  '/images/founder-john-wesonga.jpg': { width: 229, height: 286 },
  '/images/library-building.jpg': { width: 229, height: 191 },
  '/images/library-sign.jpg': { width: 229, height: 164 },
  '/images/library/children-books-group.jpg': { width: 1420, height: 860 },
  '/images/library/computer-training-mentor.jpg': { width: 960, height: 500 },
  '/images/library/children-on-library-steps.jpg': { width: 640, height: 480 },
  '/images/library/library-shelves-counter.jpg': { width: 720, height: 480 },
  '/images/library/reading-picture-books.jpg': { width: 590, height: 394 },
  '/images/library/pupils-in-classroom.jpg': { width: 590, height: 393 },
  '/images/library/classroom-book-distribution.jpg': { width: 590, height: 393 },
  '/images/library/children-holding-books.jpg': { width: 350, height: 250 },
  '/images/library/games-and-puzzles-red-table.jpg': { width: 526, height: 701 },
  '/images/library/volunteers-sorting-books.jpg': { width: 393, height: 590 },
  '/images/library/donation-cheque.jpg': { width: 780, height: 715 },
  '/images/library/laptop-donation-group.jpg': { width: 640, height: 480 },
  '/images/library/library-sign-visitors.jpg': { width: 640, height: 480 },
  '/images/library/glimmer-of-hope-door.jpg': { width: 350, height: 250 },
  '/images/library/painted-quote-wall.jpg': { width: 350, height: 250 },
  '/images/library/container-building-construction.png': { width: 637, height: 600 },
  '/images/library/early-construction-woodwork.png': { width: 483, height: 450 },
}

export function photoDimensions(src: string): PhotoDimensions {
  return PHOTO_DIMENSIONS[src] ?? { width: 1200, height: 800 }
}
