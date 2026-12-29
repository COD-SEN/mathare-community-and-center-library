import { BookOpen, Mic2, Monitor, Trophy, type LucideIcon } from 'lucide-react'
import type { ProgrammeIconName } from '@/lib/content'

const icons: Record<ProgrammeIconName, LucideIcon> = {
  BookOpen,
  Monitor,
  Trophy,
  Mic2,
}

type ProgrammeIconProps = {
  name: ProgrammeIconName
  size?: number
  className?: string
}

export function ProgrammeIcon({ name, size = 18, className }: ProgrammeIconProps) {
  const Icon = icons[name] ?? BookOpen
  return <Icon size={size} aria-hidden="true" className={className} />
}
