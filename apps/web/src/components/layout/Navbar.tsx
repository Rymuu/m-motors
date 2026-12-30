'use client'

import { useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import LogoIcon from '@/components/layout/LogoIcon'

const NavbarActions = dynamic(() => import('@/components/layout/NavbarActions'), { ssr: false })

const LINKS = [
  { href: '/vehicles?listingType=purchase', label: 'Acheter' },
  { href: '/vehicles?listingType=rental', label: 'Louer' },
  { href: '/vehicles', label: 'Catalogue' },
]

const linkClass = 'text-[15px] font-semibold text-[#0B1524] hover:text-[#2563EB] transition-colors no-underline'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="w-full bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 lg:h-[72px] flex items-center justify-between">

        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 no-underline shrink-0">
          <span className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center shrink-0">
            <LogoIcon size={24} />
          </span>
          <span className="[font-family:var(--font-sora)] font-bold text-[#0E2A6B] text-xl tracking-tight">
            M-MOTORS
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-10">
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className={linkClass}>
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4 min-w-[220px] justify-end">
          <NavbarActions />
        </div>

        {/* Téléphone et tablette : le menu s'ouvre sous la barre */}
        <button
          type="button"
          onClick={() => setOpen(value => !value)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          className="lg:hidden w-11 h-11 -mr-2 flex items-center justify-center rounded-xl text-[#0E2A6B] hover:bg-[#F5F8FD]"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div
          id="menu-mobile"
          onClick={() => setOpen(false)}
          className="lg:hidden border-t border-[#E4E9F2] px-4 sm:px-8 py-5 flex flex-col items-start gap-5"
        >
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className={linkClass}>
              {label}
            </Link>
          ))}
          <div className="w-full border-t border-[#E4E9F2] pt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <NavbarActions />
          </div>
        </div>
      )}
    </nav>
  )
}
