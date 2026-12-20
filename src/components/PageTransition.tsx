'use client'

import { usePathname } from 'next/navigation'

// Lightweight CSS-only enter transition: instant route swap, zero blocking exit delay, zero Framer Motion bundle cost
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div key={pathname} className="flex-grow flex flex-col w-full animate-page-enter">
      {children}
    </div>
  )
}
