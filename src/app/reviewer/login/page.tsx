'use client'
import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ShieldCheck, BookOpen, Users, FileCheck } from 'lucide-react'

const REVIEWER_MAP: Record<string, string> = {
  'asdi@tin2026.com': 'ASDI',
  'isna@tin2026.com': 'ISNA',
  'asni@tin2026.com': 'ASNI',
  'paperadmin@tin2026.com': 'ALL',
}

export default function ReviewerLoginPage() {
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

    if (!Object.keys(REVIEWER_MAP).includes(email)) {
      setError("Akun ini tidak terdaftar sebagai reviewer. Silakan gunakan halaman login biasa.")
      setLoading(false)
      return
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) { setError(signInError.message); setLoading(false); return; }
    router.push('/reviewer/dashboard')
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f2a5e 0%, #1d4ed8 60%, #1e40af 100%)' }}>
      
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%221%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
        
        <div>
          <div className="text-white font-black text-3xl tracking-tighter mb-2">TIN<span className="text-blue-300">2026</span></div>
          <p className="text-blue-200 text-sm">Temu Ilmiah Nasional PERSAGI</p>
        </div>

        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="text-4xl font-black text-white leading-tight mb-4">
              Reviewer Portal<br />
              <span className="text-blue-300">Peer Review System</span>
            </h1>
            <p className="text-blue-200 leading-relaxed">
              Sistem penilaian abstrak karya ilmiah TIN 2026 PERSAGI. Halaman ini khusus untuk tim reviewer yang telah ditunjuk oleh Panitia Pelaksana.
            </p>
          </motion.div>

          <div className="space-y-3">
            {[
              { icon: <BookOpen className="w-5 h-5" />, label: 'AsDI', desc: 'Gizi Klinik & Dietetik' },
              { icon: <Users className="w-5 h-5" />, label: 'ISNA', desc: 'Gizi Olahraga' },
              { icon: <FileCheck className="w-5 h-5" />, label: 'ASNI', desc: 'Gizi Komunitas' },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/20">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white flex-shrink-0">
                  {item.icon}
                </div>
                <div>
                  <div className="text-white font-bold text-sm">{item.label}</div>
                  <div className="text-blue-200 text-xs">{item.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-blue-300 text-xs">
          🔒 Seluruh data bersifat rahasia dan dilindungi oleh SOP Peer Review TIN 2026
        </p>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white lg:rounded-l-[3rem] shadow-2xl">
        <div className="max-w-md w-full">
          
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="text-2xl font-black" style={{ color: '#0f2a5e' }}>TIN<span className="text-primary-600">2026</span> — Reviewer</div>
          </div>

          <div className="mb-8">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-lg" style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-black mb-1" style={{ color: '#0f2a5e' }}>Login Reviewer</h2>
            <p className="text-slate-500 text-sm">Masukkan kredensial reviewer Anda yang telah diberikan oleh Panitia TIN 2026</p>
          </div>

          {error && (
            <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm flex items-start gap-2">
              <span className="text-red-400 mt-0.5">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Reviewer</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-400 focus:border-primary-400 outline-none transition-all shadow-sm"
                placeholder="xxxxx@tin2026.com" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-400 focus:border-primary-400 outline-none transition-all shadow-sm"
                placeholder="••••••••" />
            </div>
            <button disabled={loading} type="submit"
              className="w-full h-12 rounded-xl font-bold text-white transition-all disabled:opacity-60 hover:scale-[1.01] active:scale-[0.99] shadow-md"
              style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
              {loading ? 'Memverifikasi...' : '🔐 Masuk ke Reviewer Panel'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center text-sm text-slate-400">
            Bukan reviewer?{' '}
            <Link href="/login" className="text-primary-600 font-semibold hover:underline">Login Peserta →</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
