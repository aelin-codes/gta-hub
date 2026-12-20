'use client'

import { useState, useMemo, useDeferredValue, useEffect } from 'react'
import { Car, Crosshair, Search, Gauge, MapPin, Scale, X, SlidersHorizontal } from 'lucide-react'
import { VEHICLES, VEHICLE_CLASSES, type Vehicle, type VehicleClass } from '@/data/vehicles'
import { WEAPONS, WEAPON_CATEGORIES, type WeaponCategory } from '@/data/weapons'
import { soundFx } from '@/components/GtaSoundEffects'

type ActiveTab = 'vehicles' | 'weapons'

// Precompute category tallies & lowercase search text once at module load
const VEHICLE_CLASS_COUNTS: Record<VehicleClass, number> = VEHICLE_CLASSES.reduce((acc, cls) => {
  acc[cls] = VEHICLES.filter((v) => v.vehicleClass === cls).length
  return acc
}, {} as Record<VehicleClass, number>)

const WEAPON_CATEGORY_COUNTS: Record<WeaponCategory, number> = WEAPON_CATEGORIES.reduce((acc, cat) => {
  acc[cat] = WEAPONS.filter((w) => w.category === cat).length
  return acc
}, {} as Record<WeaponCategory, number>)

const VEHICLE_INDEX = VEHICLES.map((v) => ({
  item: v,
  haystack: `${v.name} ${v.manufacturer} ${v.realWorldAnalog} ${v.location} ${v.description}`.toLowerCase(),
}))

const WEAPON_INDEX = WEAPONS.map((w) => ({
  item: w,
  haystack: `${w.name} ${w.category} ${w.realWorldAnalog} ${w.description} ${w.unlockMethod}`.toLowerCase(),
}))

function StatBar({ label, value, colorClass }: { label: string; value: number; colorClass: string }) {
  return (
    <div>
      <div className="flex justify-between text-[11px] mb-1 tabular-nums">
        <span className="text-off-white/55">{label}</span>
        <span className="font-bold">{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-[#07090E] overflow-hidden">
        <div
          className={`h-full w-full origin-left rounded-full ${colorClass}`}
          style={{ transform: `scaleX(${value / 100})` }}
        />
      </div>
    </div>
  )
}

export default function DatabaseClientPage({}: { locale?: string }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('vehicles')
  const [vehicleSearch, setVehicleSearch] = useState('')
  const [selectedVehicleClass, setSelectedVehicleClass] = useState<VehicleClass | 'All'>('All')
  const [weaponSearch, setWeaponSearch] = useState('')
  const [selectedWeaponCat, setSelectedWeaponCat] = useState<WeaponCategory | 'All'>('All')
  const [comparedVehicles, setComparedVehicles] = useState<Vehicle[]>([])

  const deferredVehicleSearch = useDeferredValue(vehicleSearch)
  const deferredWeaponSearch = useDeferredValue(weaponSearch)

  // Deep-link support for ?tab=weapons|vehicles without forcing dynamic route bailout
  useEffect(() => {
    const tabParam = new URLSearchParams(window.location.search).get('tab')
    if (tabParam === 'weapons' || tabParam === 'vehicles') {
      setActiveTab(tabParam)
    }
  }, [])

  const switchTab = (tab: ActiveTab) => {
    soundFx.playClick()
    setActiveTab(tab)
    const url = new URL(window.location.href)
    url.searchParams.set('tab', tab)
    window.history.replaceState({}, '', url.toString())
  }

  const filteredVehicles = useMemo(() => {
    const query = deferredVehicleSearch.trim().toLowerCase()
    const out: Vehicle[] = []
    for (let i = 0; i < VEHICLE_INDEX.length; i++) {
      const { item, haystack } = VEHICLE_INDEX[i]
      if (selectedVehicleClass !== 'All' && item.vehicleClass !== selectedVehicleClass) continue
      if (query && !haystack.includes(query)) continue
      out.push(item)
    }
    return out
  }, [deferredVehicleSearch, selectedVehicleClass])

  const filteredWeapons = useMemo(() => {
    const query = deferredWeaponSearch.trim().toLowerCase()
    const out = []
    for (let i = 0; i < WEAPON_INDEX.length; i++) {
      const { item, haystack } = WEAPON_INDEX[i]
      if (selectedWeaponCat !== 'All' && item.category !== selectedWeaponCat) continue
      if (query && !haystack.includes(query)) continue
      out.push(item)
    }
    return out
  }, [deferredWeaponSearch, selectedWeaponCat])

  const toggleCompare = (v: Vehicle) => {
    soundFx.playClick()
    setComparedVehicles((prev) => {
      if (prev.some((item) => item.id === v.id)) {
        return prev.filter((item) => item.id !== v.id)
      }
      return prev.length >= 2 ? [prev[1], v] : [...prev, v]
    })
  }

  return (
    <div className="bg-[#07090E] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header Hero */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-palm-teal/15 border border-palm-teal/30 text-palm-teal text-xs font-mono uppercase tracking-widest">
            <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
            <span>State of Leonida Armory &amp; Vehicle Registry</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-display uppercase tracking-widest text-[#F1F5F4] leading-tight">
            LEONIDA <span className="text-transparent bg-clip-text bg-gradient-to-r from-palm-teal via-sunset-orange to-neon-flamingo">DATABASE</span>
          </h1>

          <p className="text-sm text-[#F1F5F4]/70 max-w-2xl mx-auto font-sans leading-relaxed">
            Confirmed tactical gear, supercars, muscle machines, and firearms indexed from Grand Theft Auto VI trailers, leaks, and gameplay breakdowns.
          </p>

          <div role="tablist" aria-label="Database categories" className="inline-flex p-1.5 rounded-2xl bg-[#101724] border border-deep-teal shadow-xl max-w-md mx-auto">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'vehicles'}
              onClick={() => switchTab('vehicles')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-mono uppercase font-bold tracking-wider transition-colors tabular-nums ${
                activeTab === 'vehicles'
                  ? 'bg-gradient-to-r from-neon-flamingo to-sunset-orange text-white shadow-lg'
                  : 'text-[#F1F5F4]/65 hover:text-white'
              }`}
            >
              <Car className="w-4 h-4" aria-hidden="true" />
              <span>Vehicles ({VEHICLES.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'weapons'}
              onClick={() => switchTab('weapons')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-mono uppercase font-bold tracking-wider transition-colors tabular-nums ${
                activeTab === 'weapons'
                  ? 'bg-gradient-to-r from-palm-teal to-blue-500 text-black font-bold shadow-lg'
                  : 'text-[#F1F5F4]/65 hover:text-white'
              }`}
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
              <span>Weapons ({WEAPONS.length})</span>
            </button>
          </div>
        </div>

        {/* COMPARISON DRAWER (Vehicles) */}
        {activeTab === 'vehicles' && comparedVehicles.length > 0 && (
          <section
            aria-label="Vehicle comparison"
            className="bg-[#101724]/95 border-2 border-palm-teal/60 rounded-3xl p-6 shadow-2xl space-y-4 animate-fade-in"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Scale className="w-5 h-5 text-palm-teal shrink-0" aria-hidden="true" />
                <h2 className="text-lg font-display uppercase tracking-wider text-[#F1F5F4] truncate tabular-nums">
                  Head-to-Head Telemetry ({comparedVehicles.length}/2)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setComparedVehicles([])}
                className="text-xs font-mono text-neon-flamingo uppercase hover:underline shrink-0"
              >
                Clear Comparison
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {comparedVehicles.map((v) => (
                <div key={v.id} className="p-4 rounded-2xl bg-[#07090E] border border-deep-teal space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase text-palm-teal">{v.manufacturer}</span>
                      <h3 className="text-base font-bold text-[#F1F5F4] truncate">{v.name}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-deep-teal text-[10px] font-mono uppercase text-off-white/80 shrink-0">
                      {v.vehicleClass}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs font-mono">
                    <StatBar label="Top Speed" value={v.speed} colorClass="bg-sunset-orange" />
                    <StatBar label="Handling Response" value={v.handling} colorClass="bg-palm-teal" />
                    <StatBar label="Acceleration" value={v.acceleration} colorClass="bg-neon-flamingo" />
                    <StatBar label="Braking Distance" value={v.braking} colorClass="bg-emerald-400" />
                  </div>

                  <p className="text-[11px] text-[#F1F5F4]/60 font-sans">
                    <strong>Real Analog:</strong> {v.realWorldAnalog} • <strong>Spawn:</strong> {v.location}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 1: VEHICLES */}
        {activeTab === 'vehicles' && (
          <div className="space-y-6 animate-page-enter">
            <div className="space-y-4 bg-[#101724]/90 border border-deep-teal rounded-3xl p-5 shadow-xl">
              <div className="relative">
                <Search className="w-4 h-4 text-[#F1F5F4]/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  name="vehicle-search"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Search vehicles"
                  value={vehicleSearch}
                  onChange={(e) => setVehicleSearch(e.target.value)}
                  placeholder="Search Cheetah, Ferrari, Raptor…"
                  className="w-full pl-11 pr-10 py-3 bg-[#07090E] border border-deep-teal rounded-2xl text-xs sm:text-sm text-[#F1F5F4] placeholder:text-[#F1F5F4]/35 focus-visible:border-palm-teal transition-colors"
                />
                {vehicleSearch && (
                  <button
                    type="button"
                    onClick={() => setVehicleSearch('')}
                    aria-label="Clear vehicle search"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-off-white/50 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center sm:flex-wrap gap-2 overflow-x-auto sm:overflow-visible pb-1 no-scrollbar text-xs font-mono uppercase tracking-wider tabular-nums">
                <button
                  type="button"
                  aria-pressed={selectedVehicleClass === 'All'}
                  onClick={() => {
                    soundFx.playClick()
                    setSelectedVehicleClass('All')
                  }}
                  className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 border ${
                    selectedVehicleClass === 'All'
                      ? 'bg-palm-teal text-black font-bold border-palm-teal'
                      : 'bg-[#07090E] text-[#F1F5F4]/65 border-deep-teal hover:text-white'
                  }`}
                >
                  All Classes ({VEHICLES.length})
                </button>
                {VEHICLE_CLASSES.filter((cls) => VEHICLE_CLASS_COUNTS[cls] > 0).map((cls) => {
                  const isSelected = selectedVehicleClass === cls
                  return (
                    <button
                      key={cls}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        soundFx.playClick()
                        setSelectedVehicleClass(cls)
                      }}
                      className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 border ${
                        isSelected
                          ? 'bg-neon-flamingo text-white font-bold border-neon-flamingo'
                          : 'bg-[#07090E] text-[#F1F5F4]/65 border-deep-teal hover:text-white hover:border-neon-flamingo/40'
                      }`}
                    >
                      {cls} ({VEHICLE_CLASS_COUNTS[cls]})
                    </button>
                  )
                })}
              </div>
            </div>

            {filteredVehicles.length === 0 ? (
              <div className="text-center py-16 bg-[#101724]/50 border border-deep-teal rounded-3xl space-y-3">
                <SlidersHorizontal className="w-8 h-8 text-[#F1F5F4]/30 mx-auto" aria-hidden="true" />
                <h2 className="text-lg font-bold uppercase text-[#F1F5F4]">No Vehicles Found</h2>
                <p className="text-xs text-[#F1F5F4]/55">No vehicle matched “{vehicleSearch}”. Try clearing the filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setVehicleSearch('')
                    setSelectedVehicleClass('All')
                  }}
                  className="px-4 py-2 rounded-xl bg-neon-flamingo text-white text-xs font-mono uppercase font-bold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredVehicles.map((vehicle) => {
                  const isCompared = comparedVehicles.some((c) => c.id === vehicle.id)

                  return (
                    <article
                      key={vehicle.id}
                      className="performance-card bg-[#101724]/70 hover:bg-[#101724] border border-deep-teal hover:border-palm-teal/60 rounded-3xl p-6 transition-[transform,background-color,border-color] duration-200 flex flex-col justify-between space-y-5 shadow-lg group hover:-translate-y-0.5"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-palm-teal bg-deep-teal px-2.5 py-1 rounded-lg border border-palm-teal/20">
                            {vehicle.vehicleClass}
                          </span>
                          <button
                            type="button"
                            aria-pressed={isCompared}
                            aria-label={isCompared ? `Remove ${vehicle.name} from comparison` : `Compare ${vehicle.name}`}
                            onClick={() => toggleCompare(vehicle)}
                            className={`text-[10px] font-mono uppercase px-2.5 py-1 rounded-lg border transition-colors ${
                              isCompared
                                ? 'bg-palm-teal text-black font-bold border-palm-teal'
                                : 'text-off-white/65 border-deep-teal hover:text-palm-teal hover:border-palm-teal/40'
                            }`}
                          >
                            {isCompared ? 'Comparing ✓' : '+ Compare'}
                          </button>
                        </div>

                        <div>
                          <span className="text-xs font-mono text-off-white/45 block uppercase tracking-wider">
                            {vehicle.manufacturer}
                          </span>
                          <h3 className="text-xl font-display uppercase tracking-wider text-[#F1F5F4] group-hover:text-palm-teal transition-colors">
                            {vehicle.name}
                          </h3>
                          <p className="text-xs text-sunset-orange font-mono mt-0.5">
                            Inspired by: {vehicle.realWorldAnalog}
                          </p>
                        </div>

                        <div className="space-y-2.5 font-mono text-xs pt-2 border-t border-deep-teal/60">
                          <StatBar label="Speed Rating" value={vehicle.speed} colorClass="bg-sunset-orange" />
                          <StatBar label="Handling" value={vehicle.handling} colorClass="bg-palm-teal" />
                          <StatBar label="Acceleration" value={vehicle.acceleration} colorClass="bg-neon-flamingo" />
                          <StatBar label="Braking" value={vehicle.braking} colorClass="bg-emerald-400" />
                        </div>

                        <p className="text-xs text-[#F1F5F4]/75 leading-relaxed font-sans">
                          {vehicle.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-deep-teal/60 text-xs font-mono space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-palm-teal min-w-0">
                          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{vehicle.location}</span>
                        </div>
                        {vehicle.trailerAppearance && (
                          <div className="text-[10px] text-off-white/45 truncate">
                            {vehicle.trailerAppearance}
                          </div>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WEAPONS */}
        {activeTab === 'weapons' && (
          <div className="space-y-6 animate-page-enter">
            <div className="space-y-4 bg-[#101724]/90 border border-deep-teal rounded-3xl p-5 shadow-xl">
              <div className="relative">
                <Search className="w-4 h-4 text-[#F1F5F4]/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  name="weapon-search"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Search weapons"
                  value={weaponSearch}
                  onChange={(e) => setWeaponSearch(e.target.value)}
                  placeholder="Search AKM, Sniper, RPG, 9mm…"
                  className="w-full pl-11 pr-10 py-3 bg-[#07090E] border border-deep-teal rounded-2xl text-xs sm:text-sm text-[#F1F5F4] placeholder:text-[#F1F5F4]/35 focus-visible:border-palm-teal transition-colors"
                />
                {weaponSearch && (
                  <button
                    type="button"
                    onClick={() => setWeaponSearch('')}
                    aria-label="Clear weapon search"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-off-white/50 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center sm:flex-wrap gap-2 overflow-x-auto sm:overflow-visible pb-1 no-scrollbar text-xs font-mono uppercase tracking-wider tabular-nums">
                <button
                  type="button"
                  aria-pressed={selectedWeaponCat === 'All'}
                  onClick={() => {
                    soundFx.playClick()
                    setSelectedWeaponCat('All')
                  }}
                  className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 border ${
                    selectedWeaponCat === 'All'
                      ? 'bg-palm-teal text-black font-bold border-palm-teal'
                      : 'bg-[#07090E] text-[#F1F5F4]/65 border-deep-teal hover:text-white'
                  }`}
                >
                  All Armory ({WEAPONS.length})
                </button>
                {WEAPON_CATEGORIES.filter((cat) => WEAPON_CATEGORY_COUNTS[cat] > 0).map((cat) => {
                  const isSelected = selectedWeaponCat === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        soundFx.playClick()
                        setSelectedWeaponCat(cat)
                      }}
                      className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 border ${
                        isSelected
                          ? 'bg-neon-flamingo text-white font-bold border-neon-flamingo'
                          : 'bg-[#07090E] text-[#F1F5F4]/65 border-deep-teal hover:text-white hover:border-neon-flamingo/40'
                      }`}
                    >
                      {cat} ({WEAPON_CATEGORY_COUNTS[cat]})
                    </button>
                  )
                })}
              </div>
            </div>

            {filteredWeapons.length === 0 ? (
              <div className="text-center py-16 bg-[#101724]/50 border border-deep-teal rounded-3xl space-y-3">
                <SlidersHorizontal className="w-8 h-8 text-[#F1F5F4]/30 mx-auto" aria-hidden="true" />
                <h2 className="text-lg font-bold uppercase text-[#F1F5F4]">No Weapons Found</h2>
                <p className="text-xs text-[#F1F5F4]/55">No weapon matched “{weaponSearch}”. Try clearing the filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setWeaponSearch('')
                    setSelectedWeaponCat('All')
                  }}
                  className="px-4 py-2 rounded-xl bg-neon-flamingo text-white text-xs font-mono uppercase font-bold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredWeapons.map((weapon) => (
                  <article
                    key={weapon.id}
                    className="performance-card bg-[#101724]/70 hover:bg-[#101724] border border-deep-teal hover:border-palm-teal/60 rounded-3xl p-6 transition-[transform,background-color,border-color] duration-200 flex flex-col justify-between space-y-5 shadow-lg group hover:-translate-y-0.5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-neon-flamingo bg-deep-teal px-2.5 py-1 rounded-lg border border-neon-flamingo/20">
                          {weapon.category}
                        </span>
                        {weapon.ammoType && (
                          <span className="text-[10px] font-mono text-off-white/65 bg-[#07090E] px-2 py-0.5 rounded border border-deep-teal">
                            {weapon.ammoType}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xl font-display uppercase tracking-wider text-[#F1F5F4] group-hover:text-neon-flamingo transition-colors">
                          {weapon.name}
                        </h3>
                        <p className="text-xs text-palm-teal font-mono mt-0.5">
                          Modeled on: {weapon.realWorldAnalog}
                        </p>
                      </div>

                      <div className="space-y-2.5 font-mono text-xs pt-2 border-t border-deep-teal/60">
                        <StatBar label="Lethality / Damage" value={weapon.damage} colorClass="bg-neon-flamingo" />
                        <StatBar label="Fire Rate / Cadence" value={weapon.fireRate} colorClass="bg-sunset-orange" />
                        <StatBar label="Accuracy & Grouping" value={weapon.accuracy} colorClass="bg-palm-teal" />
                        <StatBar label="Effective Range" value={weapon.range} colorClass="bg-emerald-400" />
                      </div>

                      <p className="text-xs text-[#F1F5F4]/75 leading-relaxed font-sans">
                        {weapon.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-deep-teal/60 text-xs font-mono min-w-0">
                      <span className="text-off-white/45 block text-[10px] uppercase">Acquisition:</span>
                      <span className="text-sunset-orange font-bold truncate block">{weapon.unlockMethod}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="border-t border-deep-teal/40 pt-6 text-center text-[10px] text-off-white/40 leading-relaxed">
          GTA 6 Hub is an unofficial fan site and is not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. All trademarks belong to their respective owners. All videos remain the property of their original creators and are embedded via official platform players.
        </div>
      </div>
    </div>
  )
}
