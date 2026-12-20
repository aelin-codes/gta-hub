'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { User, Shield, LogOut, LogIn } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { soundFx } from './GtaSoundEffects'

export default function AuthNavButton({ locale }: { locale: string }) {
  const [user, setUser] = useState<{ email?: string; id?: string } | null>(null)
  const [role, setRole] = useState<'user' | 'admin' | 'superuser'>('user')
  const [loading, setLoading] = useState(true)

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    async function loadAuth() {

      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUser({ email: session.user.email, id: session.user.id })
          if ((session.user as any).role) {
            setRole((session.user as any).role)
          }
          const { data: profile } = await supabase
            .from('users')
            .select('role')
            .eq('id', session.user.id)
            .single()
          if (profile?.role) {
            setRole(profile.role)
          } else if (session.user.email) {
            const { data: profEmail } = await supabase
              .from('users')
              .select('role')
              .eq('email', session.user.email)
              .single()
            if (profEmail?.role) {
              setRole(profEmail.role)
            }
          }
        } else {
          setUser(null)
        }
      } catch (err) {
        console.error('Failed to load user state in navbar', err)
      } finally {
        setLoading(false)
      }
    }
    loadAuth()

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'gta_users' || e.key === 'gta_active_user' || e.key === 'gta_logged_email') {
        loadAuth()
      }
    }

    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'GTA_AUTH_ROLE_UPDATED') {
        loadAuth()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('message', handleMessage)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('message', handleMessage)
    }
  }, [supabase])

  const handleSignOut = async () => {
    soundFx.playClick()
    await supabase.auth.signOut()
    setUser(null)
    window.location.href = `/${locale}`
  }

  if (loading) {
    return (
      <div className="w-16 h-8 rounded bg-deep-teal/40 animate-pulse" />
    )
  }

  if (user) {
    const isAdmin = role === 'admin' || role === 'superuser'
    return (
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <Link
          href={isAdmin ? `/${locale}/admin` : `/${locale}/dashboard`}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-deep-teal/70 hover:bg-deep-teal border border-deep-teal hover:border-palm-teal/60 text-xs font-mono text-off-white transition shrink-0 whitespace-nowrap"
          title={`Logged in as ${user.email} (${role})`}
        >
          {isAdmin ? (
            <Shield className="w-3.5 h-3.5 text-palm-teal shrink-0" />
          ) : (
            <User className="w-3.5 h-3.5 text-neon-flamingo shrink-0" />
          )}
          <span className="hidden sm:inline font-bold uppercase text-[10px] text-palm-teal">
            {role}
          </span>
          <span className="max-w-[70px] xl:max-w-[100px] truncate text-[11px] text-off-white/80">
            {user.email?.split('@')[0]}
          </span>
        </Link>

        <button
          onClick={handleSignOut}
          className="p-1.5 rounded-lg bg-midnight-teal border border-deep-teal hover:border-rose-500 text-off-white/60 hover:text-rose-400 transition shrink-0"
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  return (
    <Link
      href={`/${locale}/login`}
      aria-label="Join or log in"
      className="px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-neon-flamingo to-sunset-orange text-white hover:opacity-90 transition-opacity duration-150 rounded-xl shadow-[0_2px_10px_rgba(255,61,129,0.3)] flex items-center gap-1.5 shrink-0 whitespace-nowrap"
    >
      <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">Join / Log In</span>
      <span className="sm:hidden">Join</span>
    </Link>
  )
}
