'use client'

import { useState, useMemo, useEffect, useDeferredValue, useRef } from 'react'
import {
  Search,
  Copy,
  Check,
  PhoneCall,
  ShieldAlert,
  Star,
  Sparkles,
  Zap,
  Flame,
  CloudRain,
  Car,
  Swords,
  HeartPulse,
  Eye,
  SlidersHorizontal,
  Bookmark,
  X
} from 'lucide-react'
import { CHEATS, CHEAT_CATEGORIES, type Cheat, type CheatCategory } from '@/data/cheats'
import { soundFx } from '@/components/GtaSoundEffects'

const CATEGORY_ICONS: Record<CheatCategory, typeof Sparkles> = {
  'Health & Armor': HeartPulse,
  'Weapons': Swords,
  'Wanted Level': Flame,
  'Vehicles': Car,
  'Weather': CloudRain,
  'Player Effects': Zap,
  'World Effects': Eye,
  'Fun & Misc': Sparkles,
}

const CHEAT_CATEGORY_COUNTS: Record<CheatCategory, number> = CHEAT_CATEGORIES.reduce((acc, cat) => {
  acc[cat] = CHEATS.filter((c) => c.category === cat).length
  return acc
}, {} as Record<CheatCategory, number>)

const CHEAT_INDEX = CHEATS.map((c) => ({
  item: c,
  haystack: `${c.name} ${c.code} ${c.description} ${c.effect}`.toLowerCase(),
}))

export default function CheatsClientPage({}: { locale?: string }) {
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [selectedCategory, setSelectedCategory] = useState<CheatCategory | 'All'>('All')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false)
  const [dialedCode, setDialedCode] = useState<string | null>(null)
  const [copyError, setCopyError] = useState<string | null>(null)

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dialTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('gta6_favorite_cheats')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setFavorites(parsed)
      }
    } catch {
      // safe fallback
    }
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      if (dialTimerRef.current) clearTimeout(dialTimerRef.current)
    }
  }, [])

  const toggleFavorite = (id: string) => {
    soundFx.playClick()
    setFavorites((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      try {
        localStorage.setItem('gta6_favorite_cheats', JSON.stringify(updated))
      } catch {
        // safe fallback
      }
      return updated
    })
  }

  const handleCopy = async (cheat: Cheat) => {
    soundFx.playClick()
    setCopyError(null)
    try {
      await navigator.clipboard.writeText(cheat.code)
      setCopiedId(cheat.id)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => {
        setCopiedId((curr) => (curr === cheat.id ? null : curr))
      }, 2000)
    } catch {
      setCopyError(`Could not copy automatically. Select ${cheat.code} and copy manually.`)
    }
  }

  const handleDial = (cheat: Cheat) => {
    soundFx.playCash()
    setDialedCode(cheat.code)
    window.dispatchEvent(
      new CustomEvent('gta_cheat_executed', {
        detail: { code: cheat.code, name: cheat.name, effect: cheat.effect },
      })
    )
    if (dialTimerRef.current) clearTimeout(dialTimerRef.current)
    dialTimerRef.current = setTimeout(() => setDialedCode(null), 2500)
  }

  const filteredCheats = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase()
    const out: Cheat[] = []
    for (let i = 0; i < CHEAT_INDEX.length; i++) {
      const { item, haystack } = CHEAT_INDEX[i]
      if (selectedCategory !== 'All' && item.category !== selectedCategory) continue
      if (showOnlyFavorites && !favorites.includes(item.id)) continue
      if (q && !haystack.includes(q)) continue
      out.push(item)
    }
    return out
  }, [deferredSearch, selectedCategory, showOnlyFavorites, favorites])

  return (
    <div className="bg-[#07090E] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neon-flamingo/15 border border-neon-flamingo/30 text-neon-flamingo text-xs font-mono uppercase tracking-widest">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Leonida Cell Phone Dial Codes &amp; Console Inputs</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-display uppercase tracking-widest text-[#F1F5F4] leading-tight">
            GTA&nbsp;6 <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-flamingo via-sunset-orange to-palm-teal">CHEATS VAULT</span>
          </h1>

          <p className="text-sm text-[#F1F5F4]/70 max-w-2xl mx-auto font-sans leading-relaxed">
            Direct cellular dialing codes for the in-game iFruit 15 smartphone. Copy any code with one tap or save favorites for fast recall.
          </p>

          <div className="p-3.5 rounded-2xl bg-sunset-orange/10 border border-sunset-orange/30 text-sunset-orange text-xs flex items-center justify-center gap-2.5 max-w-xl mx-auto">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Warning:</strong> Weapon, invincibility, and explosive cheats disable trophies and achievements for your active session.
            </span>
          </div>
        </div>

        {dialedCode && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-40 lg:bottom-20 left-1/2 -translate-x-1/2 z-[180] bg-[#0E1A2B] border-2 border-palm-teal text-palm-teal px-5 py-2.5 rounded-2xl shadow-[0_0_24px_rgba(0,229,255,0.35)] flex items-center gap-2.5 animate-fade-in-up whitespace-nowrap max-w-[calc(100vw-2rem)]"
          >
            <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs sm:text-sm uppercase tracking-wider font-bold tabular-nums">
              Transmitting Dial Signal: {dialedCode}
            </span>
          </div>
        )}

        {copyError && (
          <div role="alert" aria-live="polite" className="max-w-xl mx-auto p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-mono text-center">
            {copyError}
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="space-y-4 bg-[#101724]/90 border border-deep-teal rounded-3xl p-5 shadow-xl">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#F1F5F4]/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                name="cheat-search"
                autoComplete="off"
                spellCheck={false}
                aria-label="Search cheat codes"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Cheetah, 1-999, Weather…"
                className="w-full pl-11 pr-10 py-3 bg-[#07090E] border border-deep-teal rounded-2xl text-xs sm:text-sm text-[#F1F5F4] placeholder:text-[#F1F5F4]/35 focus-visible:border-palm-teal transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#F1F5F4]/50 hover:text-[#F1F5F4] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-pressed={showOnlyFavorites}
              onClick={() => {
                soundFx.playClick()
                setShowOnlyFavorites((prev) => !prev)
              }}
              className={`px-4 py-3 rounded-2xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 border transition-colors shrink-0 tabular-nums ${
                showOnlyFavorites
                  ? 'bg-sunset-orange text-black font-bold border-sunset-orange'
                  : 'bg-[#07090E] text-[#F1F5F4]/75 border-deep-teal hover:border-sunset-orange/50 hover:text-[#F1F5F4]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${showOnlyFavorites ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>Favorites ({favorites.length})</span>
            </button>
          </div>

          <div className="flex items-center sm:flex-wrap gap-2 overflow-x-auto sm:overflow-visible pb-1 pt-1 no-scrollbar text-xs font-mono uppercase tracking-wider tabular-nums">
            <button
              type="button"
              aria-pressed={selectedCategory === 'All'}
              onClick={() => {
                soundFx.playClick()
                setSelectedCategory('All')
              }}
              className={`px-3.5 py-2 rounded-xl transition-colors shrink-0 border ${
                selectedCategory === 'All'
                  ? 'bg-palm-teal text-black font-bold border-palm-teal'
                  : 'bg-[#07090E] text-[#F1F5F4]/65 border-deep-teal hover:text-white hover:border-palm-teal/40'
              }`}
            >
              All Cheats ({CHEATS.length})
            </button>
            {CHEAT_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat]
              const isSelected = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    soundFx.playClick()
                    setSelectedCategory(cat)
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors shrink-0 border ${
                    isSelected
                      ? 'bg-neon-flamingo text-white font-bold border-neon-flamingo'
                      : 'bg-[#07090E] text-[#F1F5F4]/65 border-deep-teal hover:text-white hover:border-neon-flamingo/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{cat}</span>
                  <span className="opacity-65 text-[10px]">({CHEAT_CATEGORY_COUNTS[cat]})</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono uppercase tracking-widest text-[#F1F5F4]/55 tabular-nums">
          <span>Displaying {filteredCheats.length} tactical codes</span>
          <span>Platform: PS5 • Xbox Series X|S • PC</span>
        </div>

        {filteredCheats.length === 0 ? (
          <div className="text-center py-20 bg-[#101724]/50 border border-deep-teal rounded-3xl space-y-3">
            <SlidersHorizontal className="w-8 h-8 text-[#F1F5F4]/30 mx-auto" aria-hidden="true" />
            <h2 className="text-lg font-bold uppercase text-[#F1F5F4]">No Cheat Codes Matched</h2>
            <p className="text-xs text-[#F1F5F4]/55 max-w-sm mx-auto">
              Try a different keyword or reset the active filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setSelectedCategory('All')
                setShowOnlyFavorites(false)
              }}
              className="px-4 py-2 rounded-xl bg-neon-flamingo text-white text-xs font-mono uppercase font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCheats.map((cheat) => {
              const Icon = CATEGORY_ICONS[cheat.category] || Sparkles
              const isCopied = copiedId === cheat.id
              const isFav = favorites.includes(cheat.id)

              return (
                <article
                  key={cheat.id}
                  className="performance-card group relative bg-[#101724]/70 hover:bg-[#101724] border border-deep-teal hover:border-palm-teal/60 rounded-2xl p-5 transition-[background-color,border-color] duration-150 flex flex-col justify-between space-y-4 shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-deep-teal text-palm-teal text-[10px] font-mono uppercase tracking-wider border border-palm-teal/20">
                        <Icon className="w-3 h-3" aria-hidden="true" />
                        <span>{cheat.category}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(cheat.id)}
                        aria-pressed={isFav}
                        aria-label={isFav ? `Remove ${cheat.name} from favorites` : `Save ${cheat.name} to favorites`}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          isFav
                            ? 'bg-sunset-orange/20 text-sunset-orange border-sunset-orange/40'
                            : 'text-[#F1F5F4]/45 border-transparent hover:text-sunset-orange hover:bg-white/5'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                      </button>
                    </div>

                    <div>
                      <h3 className="text-lg font-display uppercase tracking-wider text-[#F1F5F4] group-hover:text-palm-teal transition-colors">
                        {cheat.name}
                      </h3>
                      <p className="text-xs text-[#F1F5F4]/70 mt-1 leading-relaxed">
                        {cheat.description}
                      </p>
                    </div>

                    <div className="text-[11px] font-mono text-off-white/85 bg-[#07090E] p-2 rounded-xl border border-deep-teal/70">
                      <span className="text-neon-flamingo font-bold">Effect: </span>
                      {cheat.effect}
                    </div>

                    {cheat.note && (
                      <p className="text-[10px] font-sans text-sunset-orange/85 italic leading-snug">
                        Note: {cheat.note}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-deep-teal/60 flex items-center justify-between gap-2">
                    <code translate="no" className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#F1F5F4] bg-[#07090E] px-3 py-1.5 rounded-xl border border-deep-teal select-all tabular-nums">
                      {cheat.code}
                    </code>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(cheat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono uppercase font-bold tracking-wider flex items-center gap-1.5 border transition-colors ${
                          isCopied
                            ? 'bg-emerald-500 text-black border-emerald-400'
                            : 'bg-deep-teal text-[#F1F5F4] border-deep-teal hover:border-palm-teal hover:text-palm-teal'
                        }`}
                        aria-label={`Copy code for ${cheat.name}`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDial(cheat)}
                        className="p-2 rounded-xl bg-neon-flamingo/20 hover:bg-neon-flamingo text-neon-flamingo hover:text-white border border-neon-flamingo/40 transition-colors"
                        aria-label={`Simulate dialing ${cheat.name}`}
                      >
                        <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <section className="bg-gradient-to-br from-[#101724]/90 to-[#07090E] border border-deep-teal rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="text-xl sm:text-2xl font-display uppercase tracking-widest text-[#F1F5F4] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-palm-teal" aria-hidden="true" />
            <span>How To Enter Cell Phone Cheats In GTA&nbsp;6</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans text-[#F1F5F4]/75 leading-relaxed">
            <div className="p-4 rounded-2xl bg-[#07090E]/70 border border-deep-teal space-y-1.5">
              <span className="font-mono text-neon-flamingo font-bold uppercase block text-sm">Step 1 — Open Phone</span>
              <p>Press Up on the D-Pad (or scroll click on PC) while controlling Lucia or Jason to open your smartphone.</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#07090E]/70 border border-deep-teal space-y-1.5">
              <span className="font-mono text-palm-teal font-bold uppercase block text-sm">Step 2 — Open Dial Pad</span>
              <p>Open Contacts and press Square (PS5) or X (Xbox) to switch to the keypad dialer.</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#07090E]/70 border border-deep-teal space-y-1.5">
              <span className="font-mono text-sunset-orange font-bold uppercase block text-sm">Step 3 — Enter &amp; Dial</span>
              <p>Enter the 1-999 number and hit Call. Repeat any dialed cheat straight from your call log.</p>
            </div>
          </div>
        </section>

        <div className="border-t border-deep-teal/40 pt-6 text-center text-[10px] text-off-white/40 leading-relaxed">
          GTA 6 Hub is an unofficial fan site and is not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. All trademarks belong to their respective owners. All videos remain the property of their original creators and are embedded via official platform players.
        </div>
      </div>
    </div>
  )
}
