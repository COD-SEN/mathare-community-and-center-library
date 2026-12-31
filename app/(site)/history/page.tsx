import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Camera, GraduationCap, Laptop, Users } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { HistoryChapter, HistoryProse, HistoryQuote } from '@/components/site/history-chapter'
import { HistoryContents } from '@/components/site/history-contents'
import { HistoryOverview } from '@/components/site/history-overview'
import { HistoryPeople } from '@/components/site/history-people'
import { PageHero } from '@/components/site/page-hero'
import { PhotoGrid, type PhotoGridItem } from '@/components/site/photo-grid'
import { historyChapters } from '@/lib/history'
import { getPublishedMilestones, getSiteContent } from '@/lib/cms/public'
import { managedPageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'

export async function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'history',
    title: 'Our History',
    description:
      "The history of Mathare Community Centre Library: founded in Mathare, Nairobi in 2018 by John Wesonga Mang'eni as A Glimmer of Hope, and expanded into an educational and cultural centre in 2021.",
    path: '/history',
  })
}

const chapter = (id: string) => {
  const entry = historyChapters.find((item) => item.id === id)
  if (!entry) throw new Error(`Unknown history chapter: ${id}`)
  return entry
}

const chapterOnePhotos: PhotoGridItem[] = [
  {
    src: '/images/library/glimmer-of-hope-door.jpg',
    alt: 'The painted "A Glimmer of Hope" library sign on the red wall, among silhouettes of children and the art and music centres.',
    caption:
      'The painted “A Glimmer of Hope” library sign on the red wall, among silhouettes of children and the art and music centres.',
  },
]

const chapterTwoPhotos: PhotoGridItem[] = [
  {
    src: '/images/library/reading-picture-books.jpg',
    alt: 'Pupils reading picture books at their desks during a reading session.',
    caption: 'Pupils reading picture books at their desks during a reading session.',
  },
  {
    src: '/images/library/volunteers-sorting-books.jpg',
    alt: 'Volunteers sorting through a donation of books at the library.',
    caption: 'Volunteers sorting through a donation of books at the library.',
  },
  {
    src: '/images/library/children-books-group.jpg',
    alt: 'Learners hold up new books in front of the library banner during a book distribution.',
    caption: 'Learners hold up new books during a book distribution at the library.',
  },
]

const chapterThreePhotos: PhotoGridItem[] = [
  {
    src: '/images/library/painted-quote-wall.jpg',
    alt: 'The words "Change yourself and you will change the world" painted on the library’s wooden wall.',
    caption:
      '“Change yourself and you will change the world,” painted on the wooden wall of the library.',
  },
  {
    src: '/images/library-building.jpg',
    alt: 'Mathare Community Centre Library seen from the roadside, with the welcome sign in the foreground.',
    caption: 'The library and its welcome sign, seen from the road.',
  },
]

const chapterFourPhotos: PhotoGridItem[] = [
  {
    src: '/images/library/computer-training-mentor.jpg',
    alt: 'A learner works on a laptop while a mentor guides her through a training session.',
    caption: 'A learner works on a laptop while a mentor guides her through a computer session.',
  },
  {
    src: '/images/library/laptop-donation-group.jpg',
    alt: "Young people and supporters holding up laptops donated to the library's computer programme.",
    caption: "Laptops donated for the library's computer programme.",
  },
  {
    src: '/images/library/games-and-puzzles-red-table.jpg',
    alt: 'Learners gathered around the red tables for chess and board games.',
    caption: 'Learners gathered around the red tables for chess and board games.',
  },
]

const chapterFivePhotos: PhotoGridItem[] = [
  {
    src: '/images/library/children-on-library-steps.jpg',
    alt: 'Pupils and students on the steps of the red library building, beneath the Mathare Community Centre Library sign.',
    caption:
      'Pupils and students on the steps of the red library building, beneath the Mathare Community Centre Library sign.',
  },
  {
    src: '/images/library/pupils-in-classroom.jpg',
    alt: "Pupils at work at the library's tables during a class session.",
    caption: 'Pupils at work at the library’s tables during a class session.',
  },
]

const documentedWork = [
  {
    icon: GraduationCap,
    title: 'Education',
    text: 'Teacher trainings, student working groups and seminars have been established at the centre.',
  },
  {
    icon: Laptop,
    title: 'Technology',
    text: 'Leapfrog provided six laptops so that the library could add a computer course, and George Wanjala has since conducted several computer training courses.',
  },
  {
    icon: Camera,
    title: 'Arts and culture',
    text: 'Photography projects, strongly taken up by young people in Mathare, sit alongside poetry readings by young authors from the slum, and music and dance performances.',
  },
  {
    icon: Users,
    title: 'Community life',
    text: 'Discussion circles and game nights for young and old bring the community together in the centre.',
  },
]

const todayFigures = [
  { value: '200+', label: 'Pupils and students served' },
  { value: '790+', label: 'Library visits every month' },
]

export default async function HistoryPage() {
  const [historyPage, milestones] = await Promise.all([
    getSiteContent<{ hero_lede: string }>('history.page'),
    getPublishedMilestones(),
  ])
  const defaultLede =
    'Mathare Community Centre Library was founded in 2018 in Mathare, Nairobi, as A Glimmer of Hope. This is the documented story of how it began, grew and became an educational and cultural centre for its community.'

  return (
    <main>
      <PageHero
        eyebrow="Our History"
        title="From A Glimmer of Hope to a centre of learning."
        lede={historyPage.hero_lede || defaultLede}
        breadcrumbs={[{ label: 'Our History' }]}
      />

      <HistoryOverview />

      <HistoryContents />

      <section className="container py-12 sm:py-16">
        <HistoryChapter {...chapter('chapter-1')}>
          <HistoryProse>
            <p>
              In 2018,{' '}
              <strong className="font-semibold text-ink">{site.founder}</strong> founded the
              first library in the Mathare slum: a library called{' '}
              <strong className="font-semibold text-ink">A Glimmer of Hope</strong>. John was a
              former student known to the association Bildung fördert Entwicklung e.V.
            </p>
            <p>
              The library was set up in a former Catholic church in Mathare, Nairobi. Its purpose
              was straightforward and far-reaching: to give the poorest of the poor free access
              to knowledge and education. In a slum that is home to more than 400,000 people —
              out of more than two million slum dwellers in Nairobi — that meant opening a door
              to learning that had been closed to most.
            </p>
            <p>
              In its account of the project, Bildung fördert Entwicklung e.V. describes the
              library as a milestone in development policy. Founded as A Glimmer of Hope, the
              library is known today as Mathare Community Centre Library, and the original name
              is still painted on its red wall.
            </p>
          </HistoryProse>

          <HistoryQuote
            quote="Many slum dwellers have expressed their appreciation since the library opened."
            attribution="Bildung fördert Entwicklung e.V."
          />

          <div className="mt-8">
            <PhotoGrid photos={chapterOnePhotos} columns={3} />
          </div>
        </HistoryChapter>

        <HistoryChapter {...chapter('chapter-2')}>
          <HistoryProse>
            <p>
              With the library open, the early years were spent building a collection and putting
              books and educational resources within reach of readers in Mathare.
            </p>
            <p>
              Support came from individuals and organisations. Bildung fördert Entwicklung e.V.
              supported the library both financially and materially. Numerous people from Trier
              in Germany also backed the project; among them, Nadja Sartisson of the fitness
              studio Mrs. Sporty contributed 200 English-language books and a monetary donation.
            </p>
            <p>
              The library became a place where pupils, students and neighbours could read and
              study freely — a service the community met with appreciation.
            </p>
          </HistoryProse>

          <HistoryQuote
            quote="Our association has supported the library both financially and materially."
            attribution="Bildung fördert Entwicklung e.V."
          />

          <div className="mt-8">
            <PhotoGrid photos={chapterTwoPhotos} columns={3} />
          </div>
        </HistoryChapter>

        <HistoryChapter {...chapter('chapter-3')}>
          <HistoryProse>
            <p>
              In January 2021, work began to expand the library beyond its original activities
              and into an educational and cultural centre. The centre opened at the end of
              October 2021.
            </p>
            <p>
              The expansion was about more than space. The centre was intended to promote
              cohesion in a society that is often ethnically divided, and to bring young and old
              together — a place where the wider community could gather, learn and take part.
            </p>
            <p>
              The planned programme included political education, teacher training, health
              counselling, peace work and environmental protection, as well as music and dance
              events and poetry readings by young authors from the slum. In memory of the former
              church, regular Bible studies were also to be held in the centre.
            </p>
            <p>
              Support for turning the vision into reality came from Germany — from the Globus
              Foundation, the Diocese of Mainz through the Development Policy Network in Mainz,
              the City of Trier, and members of Bildung fördert Entwicklung e.V.
            </p>
          </HistoryProse>

          <HistoryQuote
            quote="Everyone is invited to contribute their own creativity and to actively shape life in the slum."
            attribution="Bildung fördert Entwicklung e.V."
          />

          <div className="mt-8">
            <PhotoGrid photos={chapterThreePhotos} columns={3} />
          </div>
        </HistoryChapter>

        <HistoryChapter {...chapter('chapter-4')}>
          <HistoryProse>
            <p>
              The expanded centre gave the library room to do more than lend books. Its programme
              brought education, technology, the arts and community life into the same building:
            </p>
          </HistoryProse>

          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {documentedWork.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-xl border border-line bg-white p-6">
                <span className="grid size-10 place-items-center rounded-lg bg-forest text-cream">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-xl font-bold leading-snug text-forest-deep">
                  {title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>

          <HistoryProse>
            <p>
              In its report half a year after the centre opened, the association described
              photography projects, poetry readings, discussion circles, music and dance
              performances, game nights, teacher trainings and student working circles taking
              place in the centre.
            </p>
          </HistoryProse>

          <HistoryQuote
            quote="Much of what we have sown is now bearing great fruit."
            attribution="Bildung fördert Entwicklung e.V."
          />

          <div className="mt-8">
            <PhotoGrid photos={chapterFourPhotos} columns={3} />
          </div>
        </HistoryChapter>
      </section>

      <section className="on-dark relative isolate overflow-hidden bg-forest-deep text-cream">
        <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container py-12 sm:py-16">
          <HistoryChapter {...chapter('chapter-5')} tone="dark">
            <HistoryProse dark>
              <p>
                Mathare Community Centre Library is still, first and foremost, a library. Its
                shelves, its red lending counter and its reading room remain open to pupils,
                students and neighbours, and the library is operated today by Hope and Dignity
                Kenya.
              </p>
              <p>
                The work has grown around that foundation. Through programmes that run from
                literacy support to digital skills, chess and mentorship — Read to Rise, Tech for
                Tomorrow, Mind Masters and The Next Generation — the library continues to serve
                its community every week.
              </p>
              <p>
                What began in 2018 as A Glimmer of Hope is now a centre of education, culture and
                community in Mathare: a place where children and adults read, learn, meet and
                celebrate together.
              </p>
            </HistoryProse>

            <dl className="mt-8 grid max-w-xl gap-4 sm:grid-cols-2">
              {todayFigures.map((figure) => (
                <div
                  key={figure.label}
                  className="index-card index-card-dark flex flex-col-reverse p-6 pt-9"
                >
                  <dt className="mt-3 text-sm leading-snug text-cream/80">{figure.label}</dt>
                  <dd className="font-serif text-5xl font-bold leading-none text-terracotta">
                    {figure.value}
                  </dd>
                </div>
              ))}
            </dl>

            <Link href="/programmes" className="link-arrow mt-7 text-cream hover:text-terracotta">
              Explore our programmes
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <div className="mt-10">
              <PhotoGrid photos={chapterFivePhotos} columns={2} />
            </div>
          </HistoryChapter>
        </div>
      </section>

      <div className="container py-12 sm:py-16">
        <HistoryChapter {...chapter('chapter-6')}>
          <HistoryPeople />
        </HistoryChapter>
      </div>

      {milestones.length > 0 && (
        <section aria-labelledby="history-milestones-title" className="border-t border-line bg-white">
          <div className="container py-12 sm:py-16">
            <p className="eyebrow">Milestones</p>
            <h2
              id="history-milestones-title"
              className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
            >
              Moments that shaped the library.
            </h2>
            <ol className="mt-10 grid gap-6">
              {milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className="grid gap-5 rounded-2xl border border-line bg-cream p-6 sm:grid-cols-[180px_1fr] sm:items-start"
                >
                  <div>
                    <p className="font-serif text-2xl font-bold text-terracotta-dark">
                      {milestone.period}
                    </p>
                    {milestone.is_featured && (
                      <span className="pill-label mt-2">Key moment</span>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
                    <div>
                      <h3 className="font-serif text-xl font-bold leading-snug text-forest-deep">
                        {milestone.title}
                      </h3>
                      <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                        {milestone.description}
                      </p>
                    </div>
                    {milestone.image_url && (
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-cream-deep sm:w-52">
                        <Image
                          src={milestone.image_url}
                          alt={milestone.image_alt ?? milestone.title}
                          fill
                          sizes="(min-width: 640px) 208px, 100vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <CtaBand
        eyebrow="Be part of the next chapter"
        title="The story continues with you."
        body="The library's next chapter is written by the people who read, teach, volunteer and support it."
        primary={{ href: '/get-involved#donate', label: 'Donate to the library' }}
        secondary={{ href: '/get-involved', label: 'Explore ways to help' }}
      />
    </main>
  )
}
