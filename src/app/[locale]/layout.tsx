import { Inter, Bebas_Neue } from 'next/font/google'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import dynamic from 'next/dynamic'
import type { Viewport } from 'next'

export const revalidate = 60

import { locales } from '@/i18n'
import NavBar from '@/components/NavBar'
import Header from '@/components/Header'
import GtaWantedLevel from '@/components/GtaWantedLevel'
import FooterSecretTiki from '@/components/FooterSecretTiki'
import AuthNavButton from '@/components/AuthNavButton'
import KofiButton from '@/components/KofiButton'
import MobileBottomNav from '@/components/MobileBottomNav'
import PageTransition from '@/components/PageTransition'
import Link from 'next/link'
import '@/app/globals.css'
import { PAYMENTS_ENABLED } from '@/config'

// Lazy-load secondary floating gadgets & overlays so first paint stays fast
const ScrollProgressSpeedometer = dynamic(() => import('@/components/ScrollProgressSpeedometer'), { ssr: false })
const GtaRadioPlayer = dynamic(() => import('@/components/GtaRadioPlayer'), { ssr: false })
const EasterEggHunt = dynamic(() => import('@/components/EasterEggHunt'), { ssr: false })
const GtaCheatCodes = dynamic(() => import('@/components/GtaCheatCodes'), { ssr: false })
const GtaRetroFilter = dynamic(() => import('@/components/GtaRetroFilter'), { ssr: false })
const CommandPalette = dynamic(() => import('@/components/CommandPalette'), { ssr: false })
const CookieConsentBanner = dynamic(
  () => import('@/components/CookieConsent').then((m) => m.CookieConsentBanner),
  { ssr: false }
)

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#07090E',
  colorScheme: 'dark',
  viewportFit: 'cover',
}

export const metadata = {
  metadataBase: new URL('https://gta6hub.com'),
  title: {
    default: 'GTA 6 Hub — Fan Site & Video Archive',
    template: '%s | GTA 6 Hub',
  },
  description: 'The #1 unofficial fan portal for GTA 6. Browse categorized walkthroughs, Easter eggs, leaks, and guides from the GTA community. Updated daily.',
  keywords: ['GTA 6', 'GTA VI', 'Grand Theft Auto 6', 'GTA 6 guides', 'GTA 6 walkthroughs', 'Vice City', 'Leonida', 'GTA 6 leaks', 'GTA fan site'],
  authors: [{ name: 'GTA 6 Hub Community' }],
  creator: 'GTA 6 Hub',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://gta6hub.com',
    siteName: 'GTA 6 Hub',
    title: 'GTA 6 Hub — Fan Site & Video Archive',
    description: 'Browse categorized GTA 6 walkthroughs, Easter eggs, leaks, and community guides. Updated daily.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'GTA 6 Hub — The Premier Unofficial Fan Portal',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GTA 6 Hub — Fan Site & Video Archive',
    description: 'Browse categorized GTA 6 walkthroughs, Easter eggs, leaks, and community guides.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'GTA VI Hub',
  },
}

export default async function LocaleLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  if (!locales.includes(locale)) notFound()

  let messages
  try {
    messages = (await import(`../../../messages/${locale}.json`)).default
  } catch {
    notFound()
  }

  return (
    <html lang={locale} className={`${inter.variable} ${bebasNeue.variable}`}>
      <head>
        <link rel="preconnect" href="https://img.youtube.com" />
        <link rel="preconnect" href="https://i.ytimg.com" />
      </head>
      <body className="font-sans bg-midnight-teal text-off-white flex flex-col min-h-screen selection:bg-neon-flamingo selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-palm-teal focus:text-black focus:font-mono focus:text-xs focus:font-bold"
        >
          Skip to main content
        </a>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ScrollProgressSpeedometer />

          {/* Header Navigation */}
          <Header>
            <div className="max-w-[1680px] w-full mx-auto px-3 sm:px-5 lg:px-6 h-16 lg:h-20 flex items-center justify-between gap-2 lg:gap-4 min-w-0">
              {/* Logo */}
              <Link href={`/${locale}`} className="flex items-center gap-2 shrink-0 select-none group">
                <span translate="no" className="text-xl sm:text-2xl xl:text-3xl font-display tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-flamingo via-sunset-orange to-palm-teal neon-glow-flamingo whitespace-nowrap">
                  GTA&nbsp;VI&nbsp;HUB
                </span>
                <span className="hidden 2xl:inline-flex bg-palm-teal/20 text-palm-teal text-[10px] uppercase font-mono px-2 py-0.5 rounded border border-palm-teal/30 whitespace-nowrap shrink-0">
                  Fan Portal
                </span>
              </Link>

              {/* Navigation Items */}
              <NavBar locale={locale} />

              {/* Action Buttons & Wanted Level */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="hidden xl:flex">
                  <GtaWantedLevel />
                </div>
                <KofiButton className="hidden 2xl:flex" />
                {PAYMENTS_ENABLED && (
                  <Link
                    href={`/${locale}/pricing`}
                    className="hidden 2xl:inline-flex items-center px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-neon-flamingo text-neon-flamingo hover:bg-neon-flamingo hover:text-white transition-colors duration-200 rounded-xl whitespace-nowrap shrink-0"
                  >
                    Go Premium
                  </Link>
                )}
                <AuthNavButton locale={locale} />
              </div>
            </div>
          </Header>

          {/* Main Content */}
          <main id="main-content" tabIndex={-1} className="flex-grow flex flex-col pb-32 lg:pb-0 focus:outline-none">
            <PageTransition>{children}</PageTransition>
          </main>

          {/* Footer Section */}
          <footer className="bg-deep-teal border-t border-midnight-teal py-12 px-4 sm:px-6 lg:px-8 mt-auto pb-36 lg:pb-12">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-center md:text-left">
              <div className="mb-6 md:mb-0">
                <span translate="no" className="text-2xl font-display tracking-widest text-off-white">
                  GTA&nbsp;VI <span className="text-neon-flamingo">HUB</span>
                </span>
                <p className="text-xs text-off-white/50 mt-2 max-w-md">
                  Organizing Vice City &amp; Leonida secrets. Search videos, map locations, and easter eggs instantly.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs uppercase tracking-wider mb-6 md:mb-0">
                <Link href={`/${locale}/cheats`} className="text-sunset-orange hover:text-white transition-colors font-bold">
                  Cheats
                </Link>
                <Link href={`/${locale}/database`} className="text-palm-teal hover:text-white transition-colors font-bold">
                  Armory &amp; Garage
                </Link>
                <Link href={`/${locale}/takedown`} className="hover:text-sunset-orange transition-colors">
                  Takedown Request
                </Link>
                <Link href={`/${locale}/privacy`} className="hover:text-sunset-orange transition-colors">
                  Privacy Policy
                </Link>
                <Link href={`/${locale}/terms`} className="hover:text-sunset-orange transition-colors">
                  Terms of Service
                </Link>
                <Link href={`/${locale}/refunds`} className="hover:text-sunset-orange transition-colors">
                  Refund Policy
                </Link>
                <Link href={`/${locale}/legal`} className="hover:text-sunset-orange transition-colors">
                  Legal Notices
                </Link>
              </div>
            </div>

            {/* Legal Disclaimer Requirement (Section 9) */}
            <div className="max-w-7xl mx-auto border-t border-midnight-teal/30 pt-8 mt-8 text-center text-[10px] text-off-white/40 leading-relaxed flex items-center justify-center">
              <span>
                GTA 6 Hub is an unofficial fan site and is not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive.
                All trademarks belong to their respective owners. All videos remain the property of their original creators and are embedded via official platform players.
              </span>
              <FooterSecretTiki />
            </div>
          </footer>
          <MobileBottomNav locale={locale} />
          <CommandPalette locale={locale} />
          <CookieConsentBanner />
          <GtaRadioPlayer />
          <GtaCheatCodes />
          <GtaRetroFilter />
          <EasterEggHunt />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
