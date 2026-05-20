'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, BookHeart, Heart, User, Users } from 'lucide-react'

const tabs = [
  { href: '/dashboard', icon: CalendarDays, label: 'Calendar' },
  { href: '/memory', icon: BookHeart, label: 'Memories' },
  { href: '/preferences', icon: Heart, label: 'Nana' },
  { href: '/members', icon: Users, label: 'Members' },
  { href: '/profile', icon: User, label: 'Profile' },
]

export default function BottomNav() {
  const pathname = usePathname()
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-amber-100 flex">
      {tabs.map(({ href, icon: Icon, label }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors ${
              active ? 'text-orange-600' : 'text-gray-400'
            }`}
          >
            <Icon className={`w-6 h-6 ${active ? 'fill-orange-100' : ''}`} />
            <span className="text-xs font-medium">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
