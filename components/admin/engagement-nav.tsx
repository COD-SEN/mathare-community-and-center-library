import Link from 'next/link'

const links = [
  { href: '/admin/engagement/volunteering', label: 'Volunteering' },
  { href: '/admin/engagement/donations', label: 'Donations' },
  { href: '/admin/engagement/partnerships', label: 'Partnerships' },
  { href: '/admin/engagement/mentorship', label: 'Mentorship' },
  { href: '/admin/engagement/community', label: 'Community support' },
]

export function EngagementNav({ active }: { active: string }) {
  return (
    <nav aria-label="Get involved sections" className="mb-5 flex flex-wrap gap-2">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="admin-chip"
          aria-current={link.href === active ? 'true' : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
