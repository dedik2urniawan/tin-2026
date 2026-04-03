'use client'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { LogIn } from 'lucide-react'

const REVIEWER_EMAILS = ['asdi@tin2026.com', 'isna@tin2026.com', 'asni@tin2026.com', 'paperadmin@tin2026.com']

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string|null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false); return; }

    const loggedEmail = data.user?.email || ''

    // Smart routing based on role/email
    if (loggedEmail === 'admin@tin2026.com') {
      router.push('/admin')
    } else if (REVIEWER_EMAILS.includes(loggedEmail)) {
      router.push('/reviewer/dashboard')
    } else {
      // Check dual-role: cek both tables
      const [{ data: cfpUser }, { data: eventUser }] = await Promise.all([
        supabase.from('cfp_users').select('id').eq('id', data.user!.id).maybeSingle(),
        supabase.from('users').select('id').eq('id', data.user!.id).maybeSingle(),
      ])
      if (cfpUser && eventUser) {
        // User punya KEDUA akun → pilih dashboard
        router.push('/choose-dashboard')
      } else if (cfpUser) {
        router.push('/cfp/dashboard')
      } else {
        router.push('/dashboard')
      }
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 flex items-center justify-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #f8faff 0%, #eff6ff 50%, #f0f9ff 100%)' }}>
        
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-primary-100/50 blur-[70px]" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-blue-100/50 blur-[70px]" />

        <div className="max-w-md w-full mx-auto px-4 relative z-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
              <LogIn className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black mb-2" style={{ color: '#0f2a5e' }}>Selamat Datang</h1>
            <p className="text-slate-500">Masuk ke akun TIN 2026 Anda</p>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
            {error && <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-400 focus:border-primary-400 outline-none transition-all shadow-sm"
                  placeholder="nama@email.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-400 focus:border-primary-400 outline-none transition-all shadow-sm"
                  placeholder="••••••••" />
              </div>
              <button disabled={loading} type="submit"
                className="w-full h-12 rounded-xl font-bold text-white transition-all disabled:opacity-60 hover:scale-[1.01] active:scale-[0.99] shadow-md mt-2"
                style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div className="mt-6 text-center space-y-2 text-sm">
              <p className="text-slate-500">
                Belum punya akun?{' '}
                <Link href="/register" className="font-bold text-primary-600 hover:underline">Daftar sekarang</Link>
              </p>
              <p className="text-slate-400">
                Tim Reviewer?{' '}
                <Link href="/reviewer/login" className="font-bold text-indigo-600 hover:underline">Login Reviewer →</Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
