'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/utils/supabase/client'
import { Ticket, FileText, ArrowRight, LogOut } from 'lucide-react'

export default function ChooseDashboardPage() {
  const [user, setUser]       = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router  = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)
      setLoading(false)
    }
    load()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return (
    <>
      <Navbar />
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    </>
  )

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 flex items-center justify-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #f8faff 0%, #eff6ff 50%, #f5f3ff 100%)' }}>

        {/* Decorative blur blobs */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-100/60 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-indigo-100/60 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-2xl w-full mx-auto px-4 relative z-10">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-bold mb-5 border border-blue-200">
              👋 Selamat Datang Kembali
            </div>
            <h1 className="text-3xl font-black mb-3" style={{ color: '#0f2a5e' }}>
              Pilih Dashboard
            </h1>
            <p className="text-slate-500 max-w-md mx-auto">
              Akun <strong className="text-slate-700">{user?.email}</strong> terdaftar di{' '}
              <span className="text-blue-600 font-bold">2 kegiatan TIN 2026</span>.
              Pilih dashboard yang ingin Anda akses:
            </p>
          </div>

          {/* Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

            {/* Event Dashboard */}
            <button onClick={() => router.push('/dashboard')}
              className="group relative p-8 bg-white rounded-3xl border-2 border-slate-200 hover:border-blue-400
                shadow-sm hover:shadow-xl text-left transition-all duration-300 hover:-translate-y-1">
              <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(135deg, #eff6ff, #f8faff)' }} />
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-md transition-transform group-hover:scale-110"
                  style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
                  <Ticket className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-xl font-black text-slate-900 mb-2">Peserta Event</h2>
                <p className="text-sm text-slate-500 mb-5 leading-relaxed">
                  Lihat status registrasi, tiket, dan kuitansi pembayaran seminar TIN 2026.
                </p>
                <div className="flex items-center gap-2 text-blue-600 font-bold text-sm group-hover:gap-3 transition-all">
                  Buka Dashboard Event <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>

            {/* CFP Dashboard */}
            <button onClick={() => router.push('/cfp/dashboard')}
              className="group relative p-8 bg-white rounded-3xl border-2 border-slate-200 hover:border-indigo-400
                shadow-sm hover:shadow-xl text-left transition-all duration-300 hover:-translate-y-1">
              <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(135deg, #f5f3ff, #faf8ff)' }} />
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-md transition-transform group-hover:scale-110"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #6d28d9)' }}>
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-xl font-black text-slate-900 mb-2">Penulis CFP</h2>
                <p className="text-sm text-slate-500 mb-5 leading-relaxed">
                  Submit abstrak, pantau status review, dan upload full paper Call for Paper.
                </p>
                <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm group-hover:gap-3 transition-all">
                  Buka Dashboard CFP <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          </div>

          {/* Info Badge */}
          <div className="text-center p-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 mb-6">
            <p className="text-sm text-slate-500">
              💡 Anda dapat beralih antar dashboard kapan saja melalui menu navigasi
            </p>
          </div>

          {/* Logout */}
          <div className="text-center">
            <button onClick={handleLogout}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm text-slate-500
                hover:text-red-500 transition-colors font-medium">
              <LogOut className="w-4 h-4" /> Keluar dari akun ini
            </button>
          </div>

        </div>
      </main>
    </>
  )
}
