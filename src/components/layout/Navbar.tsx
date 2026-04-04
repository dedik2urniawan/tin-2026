'use client'
import Link from 'next/link'
import { motion, useScroll } from 'framer-motion'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter, usePathname } from 'next/navigation'
import { Menu, X, ChevronDown } from 'lucide-react'

const REVIEWER_EMAILS = ['asdi@tin2026.com', 'isna@tin2026.com', 'asni@tin2026.com', 'paperadmin@tin2026.com']

export default function Navbar() {
  const { scrollY } = useScroll()
  const [isScrolled, setIsScrolled] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const supabase = createClient()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    return scrollY.onChange((latest) => { setIsScrolled(latest > 50) })
  }, [scrollY])

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    checkUser()
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null)
    })
    return () => authListener.subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    setMobileOpen(false)
  }

  const isAdminRoute = pathname?.startsWith('/admin')
  const isDashboard = pathname?.startsWith('/dashboard') || isAdminRoute
  const isCfpDashboard = pathname?.startsWith('/cfp')
  const isReviewerRoute = pathname?.startsWith('/reviewer')
  const isInternalPage = isDashboard || isCfpDashboard || isReviewerRoute

  const isReviewer = REVIEWER_EMAILS.includes(user?.email)
  const isAdmin = user?.email === 'admin@tin2026.com'
  const isCfpUser = isCfpDashboard // simplified
  
  const getDashboardLink = () => {
    if (isAdmin) return '/admin'
    if (isReviewer) return '/reviewer/dashboard'
    if (isCfpDashboard) return '/cfp/dashboard'
    return '/dashboard'
  }

  let navBg: string
  if (isInternalPage) {
    navBg = 'bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-sm'
  } else if (isScrolled) {
    navBg = 'bg-white/95 backdrop-blur-xl border-b border-blue-100 shadow-md'
  } else {
    navBg = 'bg-gradient-to-r from-[#0f2a5e]/95 via-[#1d4ed8]/90 to-[#1e40af]/95 backdrop-blur-md border-b border-white/10 shadow-lg'
  }

  const textClass = isInternalPage || isScrolled ? 'text-slate-900' : 'text-white'
  const linkClass = isInternalPage || isScrolled ? 'text-slate-600 hover:text-primary-700' : 'text-white/80 hover:text-white'
  const logoColor = isInternalPage || isScrolled ? 'text-primary-700' : 'text-white'
  const logoAccent = isInternalPage || isScrolled ? 'text-primary-500' : 'text-blue-300'

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed w-full z-50 transition-all duration-300 py-3 ${navBg}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href={isInternalPage ? getDashboardLink() : '/'} className={`font-black text-2xl tracking-tighter ${logoColor}`}>
              TIN<span className={logoAccent}>2026</span>
            </Link>
          </div>

          {/* Desktop Nav Links (landing only) */}
          {!isInternalPage && (
            <div className="hidden md:flex space-x-1 items-center">
              {[
                { label: 'Agenda', href: '/#agenda' },
                { label: 'Simposium', href: '/#simposium' },
                { label: 'Venue', href: '/#venue' },
                { label: 'Call for Paper', href: '/register/cfp' },
              ].map((item) => (
                <Link key={item.label} href={item.href}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${linkClass}`}>
                  {item.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                <span className={`hidden md:inline-block text-sm font-semibold px-4 py-2 ${
                  isInternalPage || isScrolled 
                    ? 'bg-slate-100 text-slate-700 rounded-full' 
                    : 'bg-white/10 text-white rounded-full backdrop-blur-sm'
                }`}>
                  Hi, {user.email?.split('@')[0]}
                </span>

                {isAdmin && (
                  <Link href="/admin" className="hidden md:inline-flex text-sm font-bold text-amber-600 hover:text-amber-700 px-3 py-1.5 bg-amber-50 rounded-full transition-colors">
                    Admin Panel
                  </Link>
                )}

                {isReviewer && (
                  <Link href="/reviewer/dashboard" className="hidden md:inline-flex text-sm font-bold text-indigo-600 hover:text-indigo-700 px-3 py-1.5 bg-indigo-50 rounded-full transition-colors">
                    Reviewer
                  </Link>
                )}

                {!isInternalPage && (
                  <Link href={getDashboardLink()} className={`hidden sm:inline-flex text-sm font-medium transition-colors ${linkClass}`}>
                    Dashboard
                  </Link>
                )}

                <button onClick={handleLogout}
                  className="px-4 py-2 rounded-full bg-red-50 text-red-600 text-sm font-bold hover:bg-red-100 transition-all border border-red-100">
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link href="/login"
                  className={`hidden sm:inline-flex text-sm font-medium transition-colors ${linkClass}`}>
                  Masuk
                </Link>
                <Link href="/register"
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all hover:scale-105 active:scale-95 ${
                    isScrolled || isInternalPage
                      ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-600/20'
                      : 'bg-white text-primary-800 hover:bg-blue-50 shadow-lg'
                  }`}>
                  Daftar
                </Link>
              </>
            )}

            {/* Mobile Menu Toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className={`md:hidden p-2 rounded-xl ${isInternalPage || isScrolled ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="md:hidden mt-2 pb-4 border-t border-slate-100 pt-4 space-y-1 bg-white rounded-2xl px-4 shadow-xl">
            {!isInternalPage && [
              { label: 'Agenda', href: '/#agenda' },
              { label: 'Simposium', href: '/#simposium' },
              { label: 'Venue', href: '/#venue' },
              { label: 'Call for Paper', href: '/register/cfp' },
            ].map(item => (
              <Link key={item.label} href={item.href} onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 text-slate-700 hover:bg-blue-50 hover:text-primary-700 rounded-xl font-medium text-sm transition-colors">
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <div className="px-4 py-2 text-sm text-slate-500 font-medium">{user.email}</div>
                {isAdmin && <Link href="/admin" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-amber-700 hover:bg-amber-50 rounded-xl font-bold text-sm">Admin Panel</Link>}
                {isReviewer && <Link href="/reviewer/dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-indigo-700 hover:bg-indigo-50 rounded-xl font-bold text-sm">Reviewer Dashboard</Link>}
                <Link href={getDashboardLink()} onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-primary-700 hover:bg-primary-50 rounded-xl font-medium text-sm">Dashboard</Link>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl font-bold text-sm">Log Out</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 text-slate-700 hover:bg-slate-50 rounded-xl font-medium text-sm">Masuk</Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 bg-primary-600 text-white rounded-xl font-bold text-sm text-center">Daftar Sekarang</Link>
              </>
            )}
          </motion.div>
        )}
      </div>
    </motion.nav>
  )
}
