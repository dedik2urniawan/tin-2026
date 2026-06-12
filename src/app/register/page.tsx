'use client'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { motion } from 'framer-motion'
import { Ticket, FileText, ChevronRight, CheckCircle, ExternalLink } from 'lucide-react'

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
              <a href="https://anggota.persagi.org/auth" target="_blank" rel="noopener noreferrer"
                className="group flex items-start p-7 rounded-2xl bg-white border-2 border-slate-200 hover:border-slate-400 hover:shadow-lg transition-all duration-300 card-hover shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 py-1 px-4 bg-red-100 text-red-700 text-xs font-black tracking-widest uppercase rounded-bl-2xl border-b border-l border-red-200">
                   Via Web Persagi
                </div>
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mr-5 flex-shrink-0 group-hover:bg-slate-200 transition-colors">
                  <Ticket className="w-8 h-8 text-slate-700" />
                </div>
                <div className="flex-1 mt-2">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-black text-slate-900">Registrasi Even</h2>
                    <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full border border-slate-200">Peserta TIN</span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4">
                    Pendaftaran peserta Seminar/Workshop TIN 2026 kini dihandle langsung secara terpusat oleh sistem PERSAGI.
                  </p>
                  <div className="mt-4 flex items-center text-slate-600 font-bold text-sm">
                    Buka Portal Anggota Persagi <ExternalLink className="w-4 h-4 ml-1.5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </div>
              </a>
            </motion.div>

            {/* Option 2: CFP Registration */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
              <a href="https://web.persagi.org/events/temu-ilmiah-nasional-persatuan-ahli-gizi-indonesia-2026" target="_blank" rel="noopener noreferrer"
                className="group flex items-start p-7 rounded-2xl bg-white border-2 border-slate-200 hover:border-slate-400 hover:shadow-lg transition-all duration-300 card-hover shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 py-1 px-4 bg-red-100 text-red-700 text-xs font-black tracking-widest uppercase rounded-bl-2xl border-b border-l border-red-200">
                   Via Web Persagi
                </div>
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mr-5 flex-shrink-0 group-hover:bg-slate-200 transition-colors">
                  <FileText className="w-8 h-8 text-slate-700" />
                </div>
                <div className="flex-1 mt-2">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-black text-slate-900">Registrasi Call for Paper</h2>
                    <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full border border-slate-200">Penulis / Presenter</span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4">
                    Submit abstrak penelitian dan publikasi jurnal ilmiah CFP TIN 2026 kini dikelola sepenuhnya satu pintu melalui aplikasi pusat PERSAGI.
                  </p>
                  <div className="mt-4 flex items-center text-slate-600 font-bold text-sm">
                    Buka Portal Anggota Persagi <ExternalLink className="w-4 h-4 ml-1.5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </div>
              </a>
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
