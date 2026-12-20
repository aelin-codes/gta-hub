'use client'

import { useEffect, useState, useRef, useMemo, useDeferredValue } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowRight, X } from 'lucide-react'
import { CHEATS } from '@/data/cheats'
import { CHARACTERS } from '@/data/characters'
import { VEHICLES } from '@/data/vehicles'
import { WEAPONS } from '@/data/weapons'
import { soundFx } from '@/components/GtaSoundEffects'

interface SearchItem {
  id: string
  title: string
  subtitle: string
  category: 'Cheats' | 'Characters' | 'Vehicles' | 'Weapons' | 'Navigation'
  path: string
  badge?: string
  haystack: string
}

// Precompute lowercase searchable text once at module load
const STATIC_INDEX: SearchItem[] = [
  ...CHEATS.map((cheat) => ({
    id: `cheat-${cheat.id}`,
    title: `${cheat.name} (${cheat.code})`,
    subtitle: cheat.effect,
    category: 'Cheats' as const,
    path: '/cheats',
    badge: cheat.category,
    haystack: `${cheat.name} ${cheat.code} ${cheat.description} ${cheat.effect}`.toLowerCase(),
  })),
  ...CHARACTERS.map((char) => ({
    id: `char-${char.id}`,
    title: `${char.name} — “${char.nickname}”`,
    subtitle: `${char.profile.occupation} • ${char.roleCategory}`,
    category: 'Characters' as const,
    path: '/characters',
    badge: char.roleCategory,
    haystack: `${char.name} ${char.profile.fullName} ${char.profile.occupation} ${char.nickname}`.toLowerCase(),
  })),
  ...VEHICLES.map((v) => ({
    id: `veh-${v.id}`,
    title: `${v.name} (${v.manufacturer})`,
    subtitle: `Analog: ${v.realWorldAnalog} • ${v.location}`,
    category: 'Vehicles' as const,
    path: '/database?tab=vehicles',
    badge: v.vehicleClass,
    haystack: `${v.name} ${v.manufacturer} ${v.realWorldAnalog} ${v.location}`.toLowerCase(),
  })),
  ...WEAPONS.map((w) => ({
    id: `wep-${w.id}`,
    title: w.name,
    subtitle: `${w.category} • Modeled on ${w.realWorldAnalog}`,
    category: 'Weapons' as const,
    path: '/database?tab=weapons',
    badge: w.category,
    haystack: `${w.name} ${w.category} ${w.realWorldAnalog}`.toLowerCase(),
  })),
]

const NAV_ITEMS: SearchItem[] = [
  { id: 'nav-home', title: 'Home & Skyline Radar', subtitle: 'Countdown, live Leonida sensors, latest guides', category: 'Navigation', path: '', haystack: 'home skyline radar countdown' },
  { id: 'nav-cheats', title: 'Cheats & Phone Dial Codes', subtitle: 'All 1-999 cell codes for vehicles, weapons, weather', category: 'Navigation', path: '/cheats', badge: 'POPULAR', haystack: 'cheats dial codes phone 1-999' },
  { id: 'nav-database', title: 'Vehicles & Weapons Database', subtitle: 'Telemetry stats, speeds, calibers, spawn locations', category: 'Navigation', path: '/database', badge: 'NEW', haystack: 'vehicles weapons database armory garage' },
  { id: 'nav-characters', title: 'Character Vault & Dossiers', subtitle: 'Lucia, Jason, and 10 detailed noir crime profiles', category: 'Navigation', path: '/characters', haystack: 'characters dossiers lucia jason' },
  { id: 'nav-wiki', title: 'Leonida Atlas & Tactical Map', subtitle: 'Interactive GPS coordinates, sawgrass swamps, Vice Beach', category: 'Navigation', path: '/wiki', haystack: 'atlas map wiki leonida vice beach' },
  { id: 'nav-library', title: 'Surveillance Video Library', subtitle: '4K trailer breakdowns, heist walk-throughs, leaks', category: 'Navigation', path: '/library', haystack: 'library videos trailers guides' },
  { id: 'nav-articles', title: 'Editorial Lore Articles', subtitle: 'Deep dive leaks, RAGE 9 engine breakdown, 1986 vs 2026', category: 'Navigation', path: '/articles', haystack: 'articles lore news deep dive' },
]

export default function CommandPalette({ locale = 'en' }: { locale?: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsOpen((prev) => {
          if (!prev) {
            prevFocusRef.current = document.activeElement as HTMLElement | null
            soundFx.playClick()
          }
          return !prev
        })
      } else if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    const handleCustomOpen = () => {
      prevFocusRef.current = document.activeElement as HTMLElement | null
      soundFx.playClick()
      setIsOpen(true)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('gta_open_palette', handleCustomOpen)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('gta_open_palette', handleCustomOpen)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      prevFocusRef.current?.focus?.({ preventScroll: true })
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setSelectedIndex(0)
    // Avoid auto-opening mobile virtual keyboard abruptly; focus cleanly on fine pointers
    if (window.matchMedia('(pointer: fine)').matches) {
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
    }
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    if (!q) return NAV_ITEMS

    const matches: SearchItem[] = []
    for (let i = 0; i < STATIC_INDEX.length && matches.length < 12; i++) {
      if (STATIC_INDEX[i].haystack.includes(q)) {
        matches.push(STATIC_INDEX[i])
      }
    }
    for (let i = 0; i < NAV_ITEMS.length && matches.length < 12; i++) {
      if (NAV_ITEMS[i].haystack.includes(q)) {
        matches.push(NAV_ITEMS[i])
      }
    }
    return matches
  }, [deferredQuery])

  // Keep keyboard-selected item scrolled into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return
    const activeEl = listRef.current.querySelector<HTMLButtonElement>(`[data-idx="${selectedIndex}"]`)
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex, isOpen])

  const navigateTo = (item: SearchItem) => {
    soundFx.playClick()
    setIsOpen(false)
    router.push(`/${locale}${item.path}`)
  }

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % (results.length || 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + results.length) % (results.length || 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const selected = results[selectedIndex]
      if (selected) navigateTo(selected)
    }
  }

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      className="fixed inset-0 z-[200] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 animate-fade-in"
    >
      <button
        type="button"
        aria-label="Close quick search"
        className="absolute inset-0 cursor-default"
        onClick={() => setIsOpen(false)}
      />

      <div className="relative w-full max-w-2xl bg-[#0B121D] border border-palm-teal/40 rounded-3xl shadow-[0_0_40px_rgba(0,229,255,0.2)] overflow-hidden flex flex-col z-10 animate-fade-in-up">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-deep-teal bg-[#07090E] focus-within:border-palm-teal transition-colors">
          <Search className="w-5 h-5 text-palm-teal shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            name="command-search"
            autoComplete="off"
            spellCheck={false}
            aria-label="Search cheats, characters, vehicles, weapons, or pages"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search Cheetah, Lucia, 1-999, Weapons, Atlas…"
            className="flex-1 bg-transparent text-sm sm:text-base text-[#F1F5F4] placeholder:text-[#F1F5F4]/35 focus-visible:outline-none focus-visible:ring-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search query"
              className="text-off-white/50 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="hidden sm:inline-flex text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-deep-teal text-off-white/70 hover:text-white border border-deep-teal transition-colors"
          >
            ESC
          </button>
        </div>

        <div ref={listRef} className="max-h-[60vh] overflow-y-auto overscroll-contain p-2 space-y-1">
          {results.length === 0 ? (
            <div className="text-center py-12 text-[#F1F5F4]/50 font-mono text-xs">
              No tactical intel found matching “{query}”.
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex
              return (
                <button
                  key={item.id}
                  data-idx={idx}
                  type="button"
                  onClick={() => navigateTo(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full text-left px-4 py-3 rounded-2xl flex items-center justify-between gap-3 transition-colors duration-100 ${
                    isSelected
                      ? 'bg-gradient-to-r from-neon-flamingo/20 via-deep-teal to-palm-teal/10 border border-palm-teal/40'
                      : 'hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-bold text-[#F1F5F4] truncate">
                        {item.title}
                      </span>
                      {item.badge && (
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-deep-teal text-palm-teal border border-palm-teal/30 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#F1F5F4]/55 truncate font-sans">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono text-off-white/45 uppercase hidden sm:inline">
                      {item.category}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isSelected ? 'text-palm-teal translate-x-0.5' : 'text-off-white/20'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="px-5 py-2.5 bg-[#07090E] border-t border-deep-teal flex items-center justify-between text-[11px] font-mono text-off-white/45">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span className="text-palm-teal">GTA&nbsp;VI Tactical Search</span>
        </div>
      </div>
    </div>
  )
}
