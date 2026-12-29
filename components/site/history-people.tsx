import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import { partnerSourceUrl } from '@/lib/history'
import { site } from '@/lib/site'

const contributors = [
  {
    monogram: 'BfE',
    name: 'Bildung fördert Entwicklung e.V.',
    role: 'Supporting association',
    text: "The non-profit association has supported the library both financially and materially, and its members helped turn the education and culture centre into reality. Its published account of the project is the source for much of the history recorded here.",
  },
  {
    monogram: 'L',
    name: 'Leapfrog',
    role: 'Laptops for computer training',
    text: "The association Leapfrog provided a total of six laptops so that the library's services could be expanded to include a computer course.",
  },
  {
    monogram: 'NS',
    name: 'Nadja Sartisson',
    role: 'Books and a donation',
    text: 'From the fitness studio Mrs. Sporty in Trier, Nadja Sartisson contributed 200 English-language books and a monetary donation to the library.',
  },
  {
    monogram: 'GW',
    name: 'George Wanjala',
    role: 'Computer training courses',
    text: 'A member of Bildung fördert Entwicklung e.V., George Wanjala has since conducted several computer training courses at the library.',
  },
]

export function HistoryPeople() {
  return (
    <>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
        A library is built by people. Alongside the founder, the documented record names a small
        number of individuals and organisations whose contributions shaped the library and the
        centre it became.
      </p>

      <article className="index-card mt-8 flex flex-col gap-5 p-6 pt-10 sm:flex-row sm:items-start sm:gap-7 sm:p-8 sm:pt-11">
        <figure className="w-40 shrink-0 overflow-hidden rounded-xl border border-line bg-cream-deep sm:w-48">
          <Image
            src="/images/founder-john-wesonga.jpg"
            alt="John Wesonga Mang'eni, founder of Mathare Community Centre Library, standing below the library sign"
            width={229}
            height={286}
            sizes="(min-width: 640px) 192px, 160px"
            className="h-auto w-full"
          />
        </figure>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-mid">
            Founder
          </p>
          <h3 className="mt-2 font-serif text-2xl font-bold leading-tight text-forest-deep">
            {site.founder}
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
            A former student known to Bildung fördert Entwicklung e.V., John Wesonga Mang&apos;eni
            founded the first library in Mathare in 2018 as A Glimmer of Hope. He is pictured
            below the library sign.
          </p>
        </div>
      </article>

      <ul className="mt-6 grid gap-5 sm:grid-cols-2">
        {contributors.map((person) => (
          <li key={person.name} className="index-card flex flex-col p-6 pt-10">
            <span
              aria-hidden="true"
              className="grid size-12 place-items-center rounded-lg bg-forest font-serif text-sm font-bold text-cream"
            >
              {person.monogram}
            </span>
            <h3 className="mt-4 font-serif text-xl font-bold leading-snug text-forest-deep">
              {person.name}
            </h3>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-forest-mid">
              {person.role}
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{person.text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-xl border border-line bg-white p-6 sm:p-7">
        <h3 className="font-serif text-xl font-bold text-forest-deep">Also part of the story</h3>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-soft">
          The association records that the Globus Foundation, the Diocese of Mainz through the
          Development Policy Network in Mainz, the City of Trier, and many others from Trier and
          from its own membership helped turn a desirable dream into reality.
        </p>
      </div>

      <aside className="mt-6 rounded-xl border border-line bg-white p-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-mid">
            About this account
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
            This history follows the documented record: the library&apos;s own photographs and
            the project account published by Bildung fördert Entwicklung e.V.
          </p>
        </div>
        <a
          href={partnerSourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm mt-4 shrink-0 sm:mt-0"
        >
          Read the partner&apos;s account
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </aside>
    </>
  )
}
