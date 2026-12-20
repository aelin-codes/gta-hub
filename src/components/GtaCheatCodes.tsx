'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { soundFx } from './GtaSoundEffects'
import { Sparkles, Terminal, X, Zap } from 'lucide-react'

interface CheatDef {
  code: string
  title: string
  effect: string
  bonusCash?: number
}

const CHEATS: CheatDef[] = [
  { code: 'ASPIRINE', title: 'FULL HEALTH', effect: 'Restores 100% Health + Adrenaline Rush', bonusCash: 5000 },
  { code: 'PRECIOUSPROTECTION', title: 'FULL ARMOR', effect: 'Kevlar Body Armor Deployed (100%)', bonusCash: 2500 },
  { code: 'PANZER', title: 'RHINO TANK', effect: 'Spawns 60-Ton Military Tank with Cannon Blast', bonusCash: 10000 },
  { code: 'LEAVEMEALONE', title: 'CLEAR WANTED LEVEL', effect: 'Police Radios Stand Down • Heat 0★' },
  { code: 'NUTTERTOOLS', title: 'HEAVY WEAPONS', effect: 'Minigun, Rocket Launcher, Grenades & Sniper', bonusCash: 15000 },
  { code: 'THUGSTOOLS', title: 'THUG WEAPONS', effect: 'Baseball Bat, Pistol, Molotovs & Mac-10' },
  { code: 'PROFESSIONALTOOLS', title: 'PROFESSIONAL ARSENAL', effect: 'Katana, Combat Shotgun, MP5 & M4' },
  { code: 'SEAWAYS', title: 'SEAWAYS', effect: 'Amphibious Vehicles — Drive Across Vice Waters' },
  { code: 'BIGBANG', title: 'BIG BANG', effect: 'Detonates all vehicles in a 5-mile blast radius' },
  { code: 'VICE', title: 'VICE CITY OVERDRIVE', effect: 'Max Neon Boost & Miami Synth Vibes', bonusCash: 20000 },
]

export default function GtaCheatCodes() {
  const [activeCheat, setActiveCheat] = useState<{ title: string; effect: string } | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const cashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const triggerCheat = useCallback((cheat: CheatDef) => {
    soundFx.playCheatActivated()

    if (cheat.bonusCash) {
      if (cashTimerRef.current) clearTimeout(cashTimerRef.current)
      cashTimerRef.current = setTimeout(() => soundFx.playCash(), 250)
    }

    if (cheat.code === 'LEAVEMEALONE') {
      window.dispatchEvent(new CustomEvent('gta_clear_wanted'))
    }

    setActiveCheat({ title: cheat.title, effect: cheat.effect })
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    dismissTimerRef.current = setTimeout(() => setActiveCheat(null), 3500)
  }, [])

  useEffect(() => {
    let keyBuffer = ''

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return

      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }

      if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
        keyBuffer = (keyBuffer + e.key.toUpperCase()).slice(-25)
        for (const cheat of CHEATS) {
          if (keyBuffer.endsWith(cheat.code)) {
            triggerCheat(cheat)
            keyBuffer = ''
            break
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
      if (cashTimerRef.current) clearTimeout(cashTimerRef.current)
    }
  }, [triggerCheat])

  return (
    <>
      {activeCheat && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] pointer-events-none animate-fade-in-up"
        >
          <div className="px-5 py-3 rounded-2xl bg-gradient-to-r from-neon-flamingo via-sunset-orange to-palm-teal p-0.5 shadow-[0_0_28px_rgba(255,61,129,0.55)]">
            <div className="bg-midnight-teal px-5 py-2.5 rounded-[14px] text-center space-y-1">
              <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-sunset-orange" aria-hidden="true" />
                <p className="text-base sm:text-xl font-display uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-flamingo to-sunset-orange">
                  Cheat Activated: {activeCheat.title}
                </p>
              </div>
              <p className="text-xs font-mono text-palm-teal font-semibold">
                {activeCheat.effect}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Mini Cheat Console */}
      <div className="fixed bottom-[74px] left-3 lg:bottom-6 lg:left-6 z-40 select-none">
        {isOpen ? (
          <div
            role="dialog"
            aria-label="GTA Cheat Console"
            className="w-[calc(100vw-1.5rem)] max-w-[20rem] rounded-3xl bg-[#0B121D]/98 border border-deep-teal shadow-2xl p-5 space-y-3 overscroll-contain"
          >
            <div className="flex items-center justify-between border-b border-deep-teal pb-2">
              <div className="flex items-center gap-2 text-sunset-orange">
                <Terminal className="w-4 h-4" aria-hidden="true" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider">
                  GTA Cheat Console
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick()
                  setIsOpen(false)
                }}
                aria-label="Close cheat console"
                className="p-1 rounded-full text-off-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-[11px] font-mono text-off-white/60">
              Type a code on your keyboard or tap to trigger instantly:
            </p>

            <div className="max-h-60 overflow-y-auto overscroll-contain space-y-1.5 pr-1 text-xs font-mono">
              {CHEATS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => triggerCheat(c)}
                  className="w-full text-left p-2 rounded-xl bg-deep-teal/50 hover:bg-deep-teal border border-deep-teal hover:border-palm-teal/50 transition-colors flex items-center justify-between group"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-neon-flamingo group-hover:text-sunset-orange transition-colors block truncate">
                      {c.code}
                    </span>
                    <p className="text-[10px] text-off-white/55 truncate">
                      {c.title}
                    </p>
                  </div>
                  <Zap className="w-3.5 h-3.5 text-palm-teal shrink-0 ml-2 group-hover:scale-110 transition-transform" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundFx.playClick()
              setIsOpen(true)
            }}
            aria-label="Open Vice City Cheat Console"
            aria-expanded={false}
            className="flex items-center gap-2 px-3 py-2 rounded-full bg-midnight-teal/95 border border-deep-teal hover:border-sunset-orange/50 shadow-xl text-off-white hover:text-sunset-orange text-xs font-mono transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-sunset-orange" aria-hidden="true" />
            <span className="font-bold">Cheats</span>
          </button>
        )}
      </div>
    </>
  )
}
