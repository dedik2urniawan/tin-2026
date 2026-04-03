'use client'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { motion } from 'framer-motion'
import { Ticket, FileText, ChevronRight, CheckCircle } from 'lucide-react'

export default function RegisterChooser() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 flex items-center justify-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #f8faff 0%, #eff6ff 50%, #f0f9ff 100%)' }}>
        
        {/* Background decorations */}
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary-100/60 blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-blue-100/60 blur-[60px] pointer-events-none" />

        <div className="max-w-2xl w-full mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-bold mb-5 border border-primary-200">
              🎓 TIN 2026 — Temu Ilmiah Nasional PERSAGI
            </div>
            <h1 className="text-4xl font-black mb-3" style={{ color: '#0f2a5e' }}>Pilih Jenis Pendaftaran</h1>
            <p className="text-slate-500 text-lg leading-relaxed">Pilih kategori pendaftaran yang sesuai dengan kebutuhan Anda</p>
          </motion.div>

          <div className="space-y-4">
            {/* Option 1: Event Registration */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
              <Link href="/register/event"
                className="group flex items-start p-7 rounded-2xl bg-white border-2 border-slate-200 hover:border-primary-400 hover:shadow-lg transition-all duration-300 card-hover shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center mr-5 flex-shrink-0 group-hover:bg-primary-200 transition-colors">
                  <Ticket className="w-8 h-8 text-primary-700" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-black text-slate-900">Registrasi Even</h2>
                    <span className="text-xs font-bold px-3 py-1 bg-primary-100 text-primary-700 rounded-full border border-primary-200">Peserta TIN</span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4">
                    Daftar sebagai peserta Temu Ilmiah Nasional 2026. Dapatkan akses ke seluruh rangkaian acara.
                  </p>
                  <ul className="space-y-1.5">
                    {['Plenary Session & Simposium Paralel', 'Nutrition Tourism & Networking', 'Sertifikat Kehadiran SKP'].map(f => (
                      <li key={f} className="flex items-center text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-primary-500 mr-2 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center text-primary-600 font-bold text-sm">
                    Lanjut ke Form Registrasi <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Option 2: CFP Registration */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
              <Link href="/register/cfp"
                className="group flex items-start p-7 rounded-2xl bg-white border-2 border-slate-200 hover:border-indigo-400 hover:shadow-lg transition-all duration-300 card-hover shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-indigo-100 flex items-center justify-center mr-5 flex-shrink-0 group-hover:bg-indigo-200 transition-colors">
                  <FileText className="w-8 h-8 text-indigo-700" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-black text-slate-900">Registrasi Call for Paper</h2>
                    <span className="text-xs font-bold px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full border border-indigo-200">Penulis / Presenter</span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4">
                    Submit abstrak penelitian untuk dipresentasikan dan dipublikasikan di jurnal ilmiah terakreditasi.
                  </p>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {[
                      { name: 'AsDI', desc: 'Gizi Klinik & Dietetik', color: 'bg-blue-50 border-blue-200 text-blue-700' },
                      { name: 'ISNA', desc: 'Gizi Olahraga', color: 'bg-green-50 border-green-200 text-green-700' },
                      { name: 'ASNI', desc: 'Gizi Komunitas', color: 'bg-purple-50 border-purple-200 text-purple-700' },
                    ].map(s => (
                      <div key={s.name} className={`p-2 rounded-xl border text-center ${s.color}`}>
                        <div className="font-black text-sm">{s.name}</div>
                        <div className="text-xs opacity-80 leading-tight mt-0.5">{s.desc}</div>
                      </div>
                    ))}
                  </div>
                  <ul className="space-y-1.5">
                    {['Prosiding, Suplemen Jurnal, atau Jurnal Reguler', 'Oral atau Poster Presentation'].map(f => (
                      <li key={f} className="flex items-center text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-indigo-500 mr-2 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center text-indigo-600 font-bold text-sm">
                    Lanjut ke Form CFP <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="text-center mt-8 text-sm text-slate-500"
          >
            Sudah punya akun?{' '}
            <Link href="/login" className="text-primary-600 font-bold hover:underline">Masuk di sini</Link>
          </motion.div>
        </div>
      </main>
    </>
  )
}
