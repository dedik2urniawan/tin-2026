'use client'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { Ticket, FileText, X, ArrowRight, ChevronRight, Star, Users, BookOpen, ExternalLink } from 'lucide-react'

export default function HeroSection() {
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden min-h-screen flex items-center bg-white">
        
        {/* Background Decorations */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* Subtle grid */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22%232563eb%22%20fill-opacity%3D%220.04%22%20fill-rule%3D%22evenodd%22%3E%3Cpath%20d%3D%22M0%2040L40%200H20L0%2020M40%2040V20L20%2040%22/%3E%3C/g%3E%3C/svg%3E')] z-0" />
          
          {/* Blue gradient orbs */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], x: [0, 20, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="absolute -top-[15%] -right-[5%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-br from-primary-100/80 to-primary-200/40 blur-[80px]"
          />
          <motion.div
            animate={{ scale: [1, 1.1, 1], x: [0, -20, 0] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            className="absolute -bottom-[10%] -left-[5%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-tr from-blue-100/60 to-primary-50/80 blur-[60px]"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="absolute top-[30%] left-[10%] w-[30vw] h-[30vw] rounded-full bg-gradient-to-r from-cyan-50/50 to-sky-100/50 blur-[60px]"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
          <div className="text-center max-w-5xl mx-auto">

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="inline-flex items-center space-x-2 bg-primary-50 rounded-full px-5 py-2.5 mb-8 border border-primary-200 shadow-sm"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary-600"></span>
              </span>
              <span className="text-sm font-bold text-primary-800 uppercase tracking-widest">Surabaya, 3–5 Juli 2026</span>
            </motion.div>

            {/* Organization Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05 }}
              className="flex items-center justify-center gap-3 mb-6"
            >
              <div className="h-px w-16 bg-gradient-to-r from-transparent to-primary-300"></div>
              <span className="text-sm font-semibold text-primary-600 tracking-wider uppercase">Persatuan Ahli Gizi Indonesia</span>
              <div className="h-px w-16 bg-gradient-to-l from-transparent to-primary-300"></div>
            </motion.div>

            {/* Main Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
              className="text-5xl md:text-7xl lg:text-8xl font-black text-navy-900 mb-6 leading-[1.05] tracking-tighter"
              style={{ color: '#0f2a5e' }}
            >
              Temu Ilmiah<br />
              Nasional{' '}
              <span className="text-gradient-blue animate-gradient-x"
                style={{ backgroundImage: 'linear-gradient(135deg, #1e40af, #2563eb, #0ea5e9, #1d4ed8)', backgroundSize: '200%', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                PERSAGI 2026
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-600 mb-4 max-w-3xl mx-auto leading-relaxed font-light"
            >
              TIN II PERSAGI 2026
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}
              className="text-base md:text-lg text-slate-500 mb-12 max-w-3xl mx-auto leading-relaxed italic"
            >
              "Sinergi Keamanan Pangan, Ketahanan Gizi, dan Kesehatan Saluran Cerna Menuju Generasi Emas Indonesia"
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5"
            >
              {/* Daftar Sekarang — opens modal */}
              <button
                onClick={() => setShowModal(true)}
                className="group relative w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-lg text-white overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-blue-glow"
                style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}
              >
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                <span className="relative flex items-center justify-center gap-2">
                  Daftar Sekarang
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>

              {/* Call for Paper */}
              <Link href="/register/cfp"
                className="group w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-lg text-primary-700 border-2 border-primary-200 bg-primary-50 hover:bg-primary-100 hover:border-primary-300 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2">
                <BookOpen className="w-5 h-5" />
                Call for Paper
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center"
            >
              {[
                { label: 'Target Peserta', val: '500+', color: 'text-primary-700', bg: 'bg-primary-50', border: 'border-primary-100', icon: '🎓' },
                { label: 'Topik Plenary', val: '6', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-100', icon: '🎙️' },
                { label: 'Kelas Simposium', val: '3', color: 'text-violet-700', bg: 'bg-violet-50', border: 'border-violet-100', icon: '🏛️' },
                { label: 'Sistem Prosiding', val: 'OJS', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-100', icon: '📚' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.55 + i * 0.07 }}
                  className={`relative group p-6 rounded-2xl ${stat.bg} border ${stat.border} card-hover shadow-sm`}
                >
                  <div className="text-2xl mb-2">{stat.icon}</div>
                  <div className={`text-4xl sm:text-5xl font-black ${stat.color} mb-1`}>{stat.val}</div>
                  <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Registration Choice Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false) }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900">Pilih Jenis Pendaftaran</h2>
                  <p className="text-sm text-slate-500 mt-1">Pilih kategori pendaftaran yang sesuai</p>
                </div>
                <button onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4">
                {/* Option 1: Registrasi Even */}
                <a href="https://anggota.persagi.org/auth" target="_blank" rel="noopener noreferrer" onClick={() => setShowModal(false)}
                  className="group flex items-start p-5 rounded-2xl border-2 border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-all duration-200 card-hover relative overflow-hidden">
                  <div className="absolute top-0 right-0 py-1 px-3 bg-red-100 text-red-700 text-[10px] font-black tracking-wider uppercase rounded-bl-xl border-b border-l border-red-200">
                     Via Web Persagi
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mr-4 flex-shrink-0 group-hover:bg-slate-200 transition-colors">
                    <Ticket className="w-6 h-6 text-slate-700" />
                  </div>
                  <div className="flex-1 mt-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-slate-900 text-lg">Registrasi Even</h3>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">Pendaftaran peserta langsung diarahkan ke portal resmi persimpangan <strong>anggota.persagi.org</strong></p>
                    <div className="mt-3 flex items-center text-slate-600 text-sm font-semibold">
                      Buka Web Persagi <ExternalLink className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                </a>

                {/* Option 2: Registrasi Call for Paper */}
                <Link href="/register/cfp" onClick={() => setShowModal(false)}
                  className="group flex items-start p-5 rounded-2xl border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all duration-200 card-hover">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center mr-4 flex-shrink-0 group-hover:bg-indigo-200 transition-colors">
                    <FileText className="w-6 h-6 text-indigo-700" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-slate-900 text-lg">Registrasi Call for Paper</h3>
                      <span className="text-xs font-bold px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-full">Penulis / Presenter</span>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">Submit abstrak penelitian Anda untuk dipresentasikan pada TIN 2026 dan dipublikasikan di jurnal ilmiah terakreditasi.</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {['AsDI', 'ISNA', 'ASNI'].map(s => (
                        <span key={s} className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded-full font-medium">{s}</span>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center text-indigo-600 text-sm font-semibold">
                      Daftar sebagai Penulis <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </div>

              <div className="px-6 pb-6 text-center text-xs text-slate-400">
                Sudah punya akun?{' '}
                <Link href="/login" onClick={() => setShowModal(false)} className="text-primary-600 font-semibold hover:underline">
                  Masuk di sini
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
