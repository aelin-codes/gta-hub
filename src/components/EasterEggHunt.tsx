'use client'

import { useState, useEffect, useRef } from 'react'
import { soundFx } from './GtaSoundEffects'
import { Award, X, CheckCircle2 } from 'lucide-react'

interface PackageClue {
  id: string
  name: string
  location: string
  hint: string
}

const ALL_PACKAGES: PackageClue[] = [
  {
    id: 'Radar Satellite Cache',
    name: 'Radar Satellite Cache',
    location: 'Home Page',
    hint: 'Scan the Live Leonida Telemetry Radar terminal at the bottom of the home briefing.',
  },
  {
    id: 'Ocean Beach Floral Tiki',
    name: 'Ocean Beach Floral Tiki',
    location: 'Characters Page',
    hint: 'Search around the Character Registry header next to the Lucia & Jason syndicate archives.',
  },
  {
    id: 'Starfish Island Cartel Vault',
    name: 'Starfish Island Cartel Vault',
    location: 'Wiki & Interactive Map',
    hint: 'Inspect the tactical satellite map controls above the Leonida territory grid.',
  },
  {
    id: 'Weazel News Classified Safe',
    name: 'Weazel News Classified Safe',
    location: 'News & Articles',
    hint: 'Look closely near the top editorial badge of the news archives.',
  },
  {
    id: 'Leaf Links Palm Secret',
    name: 'Leaf Links Palm Secret',
    location: 'Global Footer',
    hint: 'Scroll to the very bottom of any page near the legal disclaimer palm trees.',
  },
]

export default function EasterEggHunt() {
  const [foundPackages, setFoundPackages] = useState<string[]>([])
  const [latestFound, setLatestFound] = useState<string | null>(null)
  const [showLedger, setShowLedger] = useState(false)
  const victoryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const updateFromStorage = () => {
    try {
      const stored = localStorage.getItem('gta_hidden_packages')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setFoundPackages(parsed)
      }
    } catch {
      // ignore storage errors
    }
  }

  useEffect(() => {
    updateFromStorage()

    const handlePackageFound = (e: Event) => {
      const custom = e as CustomEvent<string>
      setLatestFound(custom.detail || 'Secret Stash')
      updateFromStorage()

      if (victoryTimerRef.current) clearTimeout(victoryTimerRef.current)
      victoryTimerRef.current = setTimeout(() => {
        try {
          const stored = JSON.parse(localStorage.getItem('gta_hidden_packages') || '[]')
          if (Array.isArray(stored) && stored.length >= 5) {
            soundFx.playMissionPassed()
          }
        } catch {
          // ignore
        }
      }, 300)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLedger(false)
    }

    window.addEventListener('gta_package_found', handlePackageFound)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('gta_package_found', handlePackageFound)
      window.removeEventListener('keydown', handleKeyDown)
      if (victoryTimerRef.current) clearTimeout(victoryTimerRef.current)
    }
  }, [])

  const foundCount = foundPackages.length
  const isAllFound = foundCount >= 5

  return (
    <>
      {latestFound && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-[90] animate-fade-in-up"
        >
          <div className="bg-gradient-to-r from-neon-flamingo via-sunset-orange to-palm-teal p-0.5 rounded-2xl shadow-[0_0_24px_rgba(255,61,129,0.55)]">
            <div className="bg-midnight-teal rounded-[14px] p-4 flex items-center gap-3 text-off-white">
              <span className="text-3xl select-none" aria-hidden="true">🗿</span>
              <div>
                <p className="font-display uppercase tracking-wider text-sm text-sunset-orange">
                  Hidden Package Found
                </p>
                <p className="text-xs font-mono text-off-white/90">{latestFound}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-mono font-bold text-palm-teal bg-palm-teal/10 px-2 py-0.5 rounded border border-palm-teal/30 tabular-nums">
                    {foundCount}/5 ({Math.round((foundCount / 5) * 100)}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick()
                      setShowLedger(true)
                      setLatestFound(null)
                    }}
                    className="text-[10px] font-mono text-sunset-orange hover:underline"
                  >
                    View Checklist →
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLatestFound(null)}
                aria-label="Dismiss package notification"
                className="p-1 text-off-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-6 right-72 hidden xl:block z-40 select-none">
        <button
          type="button"
          onClick={() => {
            soundFx.playClick()
            setShowLedger(true)
          }}
          aria-label={`Hidden packages checklist: ${foundCount} of 5 found`}
          className={`flex items-center gap-2 px-3 py-2 rounded-full border text-xs font-mono shadow-xl transition-[border-color,transform] duration-150 hover:scale-[1.03] tabular-nums ${
            isAllFound
              ? 'bg-sunset-orange/20 border-sunset-orange text-sunset-orange'
              : 'bg-midnight-teal/95 border-deep-teal text-off-white/85 hover:border-palm-teal/50'
          }`}
        >
          <span className="text-sm" aria-hidden="true">🗿</span>
          <span className="font-bold">{foundCount}/5 Packages</span>
        </button>
      </div>

      {showLedger && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hidden Packages Checklist"
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 animate-fade-in"
          onClick={() => setShowLedger(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-midnight-teal border border-deep-teal rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 overscroll-contain max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-deep-teal pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl" aria-hidden="true">🗿</span>
                <div>
                  <h3 className="font-display text-xl uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-flamingo via-sunset-orange to-palm-teal">
                    Hidden Packages
                  </h3>
                  <p className="text-[10px] font-mono text-off-white/50">
                    Vice City Collectible Stash Registry
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick()
                  setShowLedger(false)
                }}
                aria-label="Close stash ledger"
                className="p-1 rounded-full text-off-white/50 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-off-white/70">Collection Status</span>
                <span className="text-palm-teal font-bold">{foundCount} of 5 Found</span>
              </div>
              <div className="h-2 w-full bg-deep-teal rounded-full overflow-hidden">
                <div
                  className="h-full w-full origin-left bg-gradient-to-r from-neon-flamingo to-sunset-orange transition-transform duration-300"
                  style={{ transform: `scaleX(${foundCount / 5})` }}
                />
              </div>
            </div>

            {isAllFound && (
              <div className="p-3 rounded-2xl bg-sunset-orange/15 border border-sunset-orange/40 text-center space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-sunset-orange font-bold text-xs font-mono">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>100% VICE CITY COMPLETION</span>
                </div>
                <p className="text-[11px] font-mono text-off-white/80">
                  Every secret stash discovered. Infinite respect unlocked.
                </p>
              </div>
            )}

            <div className="space-y-2 max-h-64 overflow-y-auto overscroll-contain pr-1">
              {ALL_PACKAGES.map((pkg, i) => {
                const isFound = foundPackages.includes(pkg.id)
                return (
                  <div
                    key={pkg.id}
                    className={`p-3 rounded-2xl border transition-colors ${
                      isFound
                        ? 'bg-deep-teal/40 border-palm-teal/50'
                        : 'bg-black/30 border-deep-teal/60 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {isFound ? (
                          <CheckCircle2 className="w-4 h-4 text-palm-teal shrink-0" aria-hidden="true" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-off-white/30 flex items-center justify-center text-[9px] font-mono text-off-white/50 shrink-0 tabular-nums">
                            {i + 1}
                          </span>
                        )}
                        <span className={`text-xs font-bold font-mono truncate ${isFound ? 'text-palm-teal line-through' : 'text-off-white'}`}>
                          {pkg.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono uppercase text-sunset-orange px-2 py-0.5 rounded bg-deep-teal shrink-0">
                        {pkg.location}
                      </span>
                    </div>
                    {!isFound && (
                      <p className="text-[11px] font-mono text-off-white/60 mt-1.5 pl-6">
                        Hint: {pkg.hint}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick()
                setShowLedger(false)
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-neon-flamingo to-sunset-orange text-white text-xs font-mono font-bold uppercase tracking-wider shadow-lg hover:opacity-95 transition-opacity"
            >
              Close Stash Ledger
            </button>
          </div>
        </div>
      )}
    </>
  )
}
