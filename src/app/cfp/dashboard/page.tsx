'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/utils/supabase/client'
import {
  FileText, CheckCircle2, Clock, AlertCircle, XCircle,
  Plus, Upload, MessageSquare, BookOpen, FileUp, Award, ExternalLink, Download
} from 'lucide-react'

const SUBJECT_INFO: Record<string, { name: string; color: string; bg: string; border: string; desc: string }> = {
  ASDI: { name: 'AsDI', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', desc: 'Asosiasi Dietisien Indonesia' },
  ISNA: { name: 'ISNA', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', desc: 'Indonesia Sport Nutritionist Association' },
  ASNI: { name: 'ASNI', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200', desc: 'Asosiasi Nutrisionis Indonesia' },
}

const STATUS_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string; border: string }> = {
  submitted:    { label: 'Menunggu Review',  icon: Clock,        color: 'text-amber-700',  bg: 'bg-amber-50',  border: 'border-amber-200' },
  under_review: { label: 'Sedang Direview',  icon: BookOpen,     color: 'text-blue-700',   bg: 'bg-blue-50',   border: 'border-blue-200' },
  revision:     { label: 'Perlu Revisi',     icon: AlertCircle,  color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200' },
  accepted:     { label: 'Abstrak Diterima ✅',icon: CheckCircle2, color: 'text-emerald-700',bg: 'bg-emerald-50',border: 'border-emerald-200' },
  rejected:     { label: 'Ditolak',          icon: XCircle,      color: 'text-red-700',    bg: 'bg-red-50',    border: 'border-red-200' },
  full_paper_submitted: { label: 'Full Paper Terkirim', icon: FileUp, color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
  final_accepted:       { label: 'Final / Siap Presentasi ✅', icon: Award, color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200' },
}

export default function CFPDashboard() {
  const [user, setUser]       = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [papers, setPapers]   = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)
  const router  = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const load = async () => {
      try {
        // 1. Pastikan user login
        const { data: { user }, error: authErr } = await supabase.auth.getUser()
        if (authErr || !user) { router.push('/login'); return }
        setUser(user)

        // 2. Ambil profil dari cfp_users
        const { data: cfpProfile, error: profileErr } = await supabase
          .from('cfp_users')
          .select('*')
          .eq('id', user.id)
          .maybeSingle()

        if (profileErr) {
          setError(`Gagal memuat profil: ${profileErr.message}`)
          return
        }

        if (!cfpProfile) {
          // Bukan CFP user → ke dashboard event
          router.push('/dashboard')
          return
        }
        setProfile(cfpProfile)

        // 3. Ambil daftar abstrak/papers milik user
        const { data: submissions, error: papersErr } = await supabase
          .from('papers')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (papersErr) {
          console.warn('papers error:', papersErr.message)
        }
        setPapers(submissions || [])

      } catch (e: any) {
        setError('Terjadi kesalahan tidak terduga: ' + e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Loading ─────────────────────────────────────────────────
  if (loading) return (
    <>
      <Navbar />
      <div className="min-h-screen pt-24 flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 20%, #f8faff 100%)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Memuat dashboard CFP...</p>
        </div>
      </div>
    </>
  )

  // ── Error ─────────────────────────────────────────────────
  if (error) return (
    <>
      <Navbar />
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="max-w-md mx-auto p-8 bg-red-50 border border-red-200 rounded-3xl text-center">
          <p className="text-red-600 font-bold text-lg mb-2">⚠️ Terjadi Kesalahan</p>
          <p className="text-red-500 text-sm mb-6">{error}</p>
          <button onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors">
            Coba Lagi
          </button>
        </div>
      </div>
    </>
  )

  const subjectInfo = SUBJECT_INFO[profile?.subject] || {}

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16"
        style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 20%, #f8faff 70%, #f5f3ff 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── Header ── */}
          <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm text-indigo-600 font-bold uppercase tracking-wider">Call for Paper TIN 2026</p>
                {profile?.subject && (
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border
                    ${subjectInfo.bg} ${subjectInfo.color} ${subjectInfo.border}`}>
                    {subjectInfo.name}
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-black" style={{ color: '#1e1b4b' }}>Dashboard Penulis</h1>
              <p className="text-slate-500 mt-1">
                Selamat datang, <span className="font-bold text-slate-700">{profile?.full_name || user?.email}</span>
              </p>
            </div>
            <a href="https://web.persagi.org/events/temu-ilmiah-nasional-persatuan-ahli-gizi-indonesia-2026" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-white shadow-lg
                hover:scale-105 active:scale-95 transition-all bg-red-600 hover:bg-red-700">
              <ExternalLink className="w-5 h-5" /> Buka Web Persagi
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* ── Main: Submissions ── */}
            <div className="lg:col-span-2 space-y-6">

              {/* ── ALihkan CFP ke Persagi Pusat ── */}
              <div className="bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 py-1 px-4 bg-red-500 text-white text-xs font-black tracking-widest uppercase rounded-bl-2xl">
                   PENGUMUMAN PENTING
                </div>
                <h3 className="text-red-900 font-black text-xl mb-3 flex items-center gap-2 mt-2">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                  Sistem CFP TIN 2026 Dipindahkan
                </h3>
                <p className="text-red-800 text-sm mb-5 leading-relaxed font-medium">
                  Sehubungan dengan perubahan kebijakan DPP PERSAGI, seluruh platform pengumpulan abstrak (Call for Paper) TIN 2026 kini telah dikonsolidasikan dan dipindahkan <strong>sepenuhnya menjadi satu pintu melalui portal resmi PERSAGI</strong>. Anda tidak dapat lagi mengirimkan atau menambahkan submission baru melalui portal ini.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a href="https://web.persagi.org/events/temu-ilmiah-nasional-persatuan-ahli-gizi-indonesia-2026" target="_blank" rel="noopener noreferrer" 
                    className="inline-flex items-center gap-2 px-5 py-3 bg-red-600 text-white font-bold rounded-xl text-sm hover:bg-red-700 transition-colors shadow-md hover:shadow-lg">
                    <ExternalLink className="w-4 h-4" /> Kunjungi Portal CFP Persagi Pusat
                  </a>
                </div>
              </div>

              {/* Template Info Card */}
              <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 shadow-sm opacity-60 pointer-events-none">
                <h3 className="text-indigo-900 font-bold text-lg mb-2 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  Template & Panduan Abstrak
                </h3>
                <p className="text-indigo-800 text-sm mb-4 leading-relaxed">
                  Sebelum melakukan submission, pastikan format tulisan Abstrak Anda telah disesuaikan dengan standar format panitia TIN 2026.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a href="https://docs.google.com/document/d/1McaMuu7RuX36uI4k_5WcdNbfQqAx-OvgbMI1BAhJ5Bk/edit?usp=sharing" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-indigo-200 text-indigo-700 font-bold rounded-xl text-sm hover:bg-slate-50 transition-colors shadow-sm">
                    <ExternalLink className="w-4 h-4" /> Lihat Format G-Docs
                  </a>
                  <a href="/template.docx" download="Template Abstrak - TIN 2026.docx" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white shadow-sm hover:scale-105 transition-all" style={{ background: 'linear-gradient(135deg, #1e40af, #3b82f6)' }}>
                    <Download className="w-4 h-4" /> Unduh Template Word
                  </a>
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-xl font-bold flex items-center" style={{ color: '#1e1b4b' }}>
                    <FileText className="w-6 h-6 mr-2 text-indigo-600" /> Daftar Submission Abstrak
                  </h2>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                    {papers.length} Submission
                  </span>
                </div>

                {papers.length === 0 ? (
                  <div className="p-14 text-center">
                    <div className="w-16 h-16 rounded-3xl bg-indigo-50 flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-8 h-8 text-indigo-300" />
                    </div>
                    <h3 className="font-bold text-slate-700 mb-2">Belum ada submission</h3>
                    <p className="text-slate-400 text-sm mb-6">
                      Klik tombol di bawah untuk mengunggah abstrak pertama Anda
                    </p>
                    <a href="https://web.persagi.org/events/temu-ilmiah-nasional-persatuan-ahli-gizi-indonesia-2026" target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white text-sm
                        hover:scale-105 transition-all shadow-md bg-red-600 hover:bg-red-700">
                      <ExternalLink className="w-4 h-4" /> Buka Web Persagi
                    </a>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {papers.map((paper, idx) => {
                      const st = STATUS_CONFIG[paper.status] || STATUS_CONFIG['submitted']
                      const StIcon = st.icon
                      const pSubj = SUBJECT_INFO[paper.subject || profile?.subject] || subjectInfo
                      return (
                        <div key={paper.id} className="p-6 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1 mr-4">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="text-xs font-mono text-slate-400">#{String(idx+1).padStart(2,'0')}</span>
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                                  ${pSubj.bg} ${pSubj.color} border ${pSubj.border}`}>
                                  {pSubj.name || paper.subject}
                                </span>
                                <span className="text-xs text-slate-400 capitalize">{paper.presentation_type}</span>
                              </div>
                              <h3 className="font-bold text-slate-900 text-base leading-snug">{paper.title}</h3>
                              <p className="text-sm text-slate-500 mt-1">{paper.authors}</p>
                            </div>
                            <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center
                              gap-1.5 flex-shrink-0 ${st.bg} ${st.color} ${st.border}`}>
                              <StIcon className="w-3.5 h-3.5" />
                              {st.label}
                            </div>
                          </div>

                          {paper.reviewer_comment_public && (
                            <div className="mt-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                              <p className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                <MessageSquare className="w-3.5 h-3.5" /> Catatan Reviewer
                              </p>
                              <p className="text-sm text-slate-700 leading-relaxed">{paper.reviewer_comment_public}</p>
                            </div>
                          )}

                          {paper.final_score && (
                            <div className="mt-3">
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl">
                                <Award className="w-4 h-4 text-amber-600" />
                                <span className="text-sm font-bold text-amber-800">
                                  Skor: {Number(paper.final_score).toFixed(2)}/5.00
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="mt-4 flex flex-wrap gap-2">
                            {paper.status === 'accepted' && (
                              <Link href={`/cfp/dashboard/fullpaper/${paper.id}`}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600
                                  text-white text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm">
                                <FileUp className="w-4 h-4" /> Upload Full Paper
                              </Link>
                            )}
                            {paper.status === 'revision' && (
                              <Link href={`/cfp/dashboard/upload?revise=${paper.id}`}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500
                                  text-white text-sm font-bold hover:bg-orange-600 transition-colors shadow-sm">
                                <Upload className="w-4 h-4" /> Upload Revisi Abstrak
                              </Link>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* ── Sidebar ── */}
            <div className="space-y-6">

              {/* Profil */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold mb-4 border-b pb-3" style={{ color: '#1e1b4b' }}>Profil Penulis</h3>
                <div className="space-y-3 text-sm">
                  {[
                    { label: 'Nama Lengkap', value: profile?.full_name },
                    { label: 'Instansi', value: profile?.institution },
                    { label: 'Email', value: user?.email },
                    { label: 'No. HP', value: profile?.phone },
                  ].map(item => (
                    <div key={item.label} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-0.5">{item.label}</div>
                      <div className="font-semibold text-slate-900 text-sm break-all">{item.value || '-'}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detail CFP */}
              {profile?.subject && (
                <div className={`p-6 rounded-3xl shadow-sm border ${subjectInfo.border} ${subjectInfo.bg}`}>
                  <h3 className={`text-lg font-bold mb-4 border-b border-current/20 pb-3 ${subjectInfo.color}`}>
                    Detail Submission
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="p-3 rounded-xl bg-white/70 border border-white">
                      <div className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-1">Bidang / Subject</div>
                      <div className={`font-black text-lg ${subjectInfo.color}`}>{subjectInfo.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{subjectInfo.desc}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/70 border border-white">
                      <div className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-1">Jenis Presentasi</div>
                      <div className="font-bold text-slate-900">
                        {profile?.presentation_type === 'oral' ? '🎤 Oral Presentation' : '🖼️ Poster Presentation'}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/70 border border-white">
                      <div className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-1">Target Publikasi</div>
                      <div className="font-bold text-slate-900 text-xs leading-relaxed">
                        {profile?.publication_target || profile?.publication_type?.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold mb-4" style={{ color: '#1e1b4b' }}>Timeline CFP</h3>
                <div className="space-y-3 text-xs text-slate-600">
                  {[
                    { date: '01 Mei 2026', event: 'Batas Submit Abstrak', done: true },
                    { date: '16–31 Mei 2026', event: 'Proses Review', done: false },
                    { date: '05 Jun 2026', event: 'Pengumuman Hasil', done: false },
                    { date: '20 Jun 2026', event: 'Upload Full Paper', done: false },
                    { date: '3–5 Jul 2026', event: 'Presentasi TIN 2026', done: false },
                  ].map((t, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0
                        ${t.done ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                      <div>
                        <div className={`font-bold ${t.done ? 'text-emerald-700' : 'text-slate-700'}`}>{t.date}</div>
                        <div className="text-slate-500">{t.event}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
