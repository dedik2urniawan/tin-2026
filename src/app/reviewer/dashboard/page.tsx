import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { FileText, Clock, CheckCircle2, AlertCircle, XCircle, BookOpen, Award, Users, ExternalLink } from 'lucide-react'

const REVIEWER_SUBJECTS: Record<string, string | null> = {
  'asdi@tin2026.com': 'ASDI',
  'isna@tin2026.com': 'ISNA',
  'asni@tin2026.com': 'ASNI',
  'paperadmin@tin2026.com': null, // null = all
}

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  submitted: { label: 'Menunggu Review', color: 'text-amber-700', bg: 'bg-amber-100' },
  under_review: { label: 'Sedang Direview', color: 'text-blue-700', bg: 'bg-blue-100' },
  revision: { label: 'Revisi', color: 'text-orange-700', bg: 'bg-orange-100' },
  accepted: { label: 'Diterima', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  rejected: { label: 'Ditolak', color: 'text-red-700', bg: 'bg-red-100' },
  full_paper_submitted: { label: 'Full Paper Masuk', color: 'text-purple-700', bg: 'bg-purple-100' },
  final_accepted: { label: 'Selesai (Final)', color: 'text-indigo-700', bg: 'bg-indigo-100' },
}

const SUBJECT_INFO: Record<string, { label: string; color: string; bg: string; border: string }> = {
  ASDI: { label: 'AsDI', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
  ISNA: { label: 'ISNA', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  ASNI: { label: 'ASNI', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
}

export default async function ReviewerDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !Object.keys(REVIEWER_SUBJECTS).includes(user.email!)) redirect('/reviewer/login')

  const subject = REVIEWER_SUBJECTS[user.email!]
  const isSuperAdmin = subject === null

  let query = supabase.from('papers')
    .select('*')
    .eq('is_cfp', true)
    .order('created_at', { ascending: false })

  if (!isSuperAdmin && subject) {
    query = query.eq('subject', subject)
  }

  const { data: rawPapers } = await query

  let papers = rawPapers || []
  if (papers.length > 0) {
    const userIds = papers.map((p: any) => p.user_id)
    const [{ data: evtUsers }, { data: cfpUsers }] = await Promise.all([
      supabase.from('users').select('id, full_name, institution').in('id', userIds),
      supabase.from('cfp_users').select('id, full_name, institution').in('id', userIds)
    ])
    
    papers = papers.map((p: any) => ({
        ...p,
        author: evtUsers?.find(u => u.id === p.user_id),
        cfp_author: cfpUsers?.find(u => u.id === p.user_id)
    }))
  }

  const stats = {
    total: papers?.length || 0,
    pending: papers?.filter(p => p.status === 'submitted').length || 0,
    reviewing: papers?.filter(p => p.status === 'under_review').length || 0,
    accepted: papers?.filter(p => p.status === 'accepted').length || 0,
    rejected: papers?.filter(p => p.status === 'rejected').length || 0,
    avgScore: papers?.filter(p => p.final_score).length
      ? (papers!.filter(p => p.final_score).reduce((s, p) => s + Number(p.final_score), 0) / papers!.filter(p => p.final_score).length).toFixed(2)
      : '-'
  }

  const subjectLabel = isSuperAdmin ? 'Semua Bidang' : (SUBJECT_INFO[subject!]?.label || subject)

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-12" style={{ background: 'linear-gradient(135deg, #f8faff 0%, #f1f5f9 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="mb-8 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-indigo-600 uppercase tracking-wider">Reviewer Portal</span>
                {!isSuperAdmin && subject && (
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${SUBJECT_INFO[subject].bg} ${SUBJECT_INFO[subject].color} ${SUBJECT_INFO[subject].border}`}>
                    {subjectLabel}
                  </span>
                )}
                {isSuperAdmin && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-indigo-50 text-indigo-700 border-indigo-200">
                    ⭐ Superadmin — All Subjects
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-black" style={{ color: '#0f2a5e' }}>Dashboard Reviewer</h1>
              <p className="text-slate-500 mt-1">Selamat datang, <span className="font-semibold">{user.email}</span></p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: 'Total', value: stats.total, color: 'text-slate-700', bg: 'bg-white', border: 'border-slate-200' },
              { label: 'Belum Direview', value: stats.pending, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
              { label: 'Sedang Review', value: stats.reviewing, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
              { label: 'Diterima', value: stats.accepted, color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
              { label: 'Ditolak', value: stats.rejected, color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' },
              { label: 'Rata-rata Skor', value: stats.avgScore, color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200' },
            ].map((s, i) => (
              <div key={i} className={`p-4 rounded-2xl border ${s.bg} ${s.border} shadow-sm text-center`}>
                <div className={`text-2xl md:text-3xl font-black ${s.color}`}>{s.value}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold flex items-center gap-2" style={{ color: '#0f2a5e' }}>
                <FileText className="w-5 h-5 text-indigo-600" />
                Daftar Submisi Abstrak
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <tr>
                    <th className="px-5 py-4">ID / Tanggal</th>
                    <th className="px-5 py-4">Penulis</th>
                    <th className="px-5 py-4">Judul Abstrak</th>
                    {isSuperAdmin && <th className="px-5 py-4 text-center">Subject</th>}
                    <th className="px-5 py-4 text-center">Presentasi</th>
                    <th className="px-5 py-4 text-center">Publikasi</th>
                    <th className="px-5 py-4 text-center">Status</th>
                    <th className="px-5 py-4 text-center">Skor</th>
                    <th className="px-5 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {papers?.map((row, idx) => {
                    const st = STATUS_MAP[row.status] || STATUS_MAP['submitted']
                    const authorData = row.author || row.cfp_author
                    const subj = row.subject ? SUBJECT_INFO[row.subject] : null
                    return (
                      <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs font-bold text-indigo-600">TIN-{row.id.slice(0,6).toUpperCase()}</div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {new Date(row.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900 text-sm">{row.authors}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{authorData?.institution}</div>
                        </td>
                        <td className="px-5 py-4 max-w-xs">
                          <p className="font-medium text-slate-900 leading-snug line-clamp-2">{row.title}</p>
                        </td>
                        {isSuperAdmin && (
                          <td className="px-5 py-4 text-center">
                            {subj && (
                              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${subj.bg} ${subj.color} ${subj.border}`}>
                                {subj.label}
                              </span>
                            )}
                          </td>
                        )}
                        <td className="px-5 py-4 text-center">
                          <span className="text-xs font-medium text-slate-600 capitalize">
                            {row.presentation_type === 'oral' ? '🎤 Oral' : '🖼️ Poster'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className="text-xs text-slate-500 capitalize">{row.publication_type?.replace('_', ' ') || '-'}</span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${st.bg} ${st.color}`}>
                            {st.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          {row.final_score ? (
                            <div className="flex flex-col items-center">
                              <span className="text-base font-black text-indigo-700">{Number(row.final_score).toFixed(2)}</span>
                              <span className="text-xs text-slate-400">/5.00</span>
                            </div>
                          ) : <span className="text-slate-300 text-xs">—</span>}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex flex-col gap-1.5">
                            <Link href={`/reviewer/review/${row.id}`}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white hover:scale-105 transition-all shadow-sm"
                              style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
                              <BookOpen className="w-3.5 h-3.5" />
                              {row.final_score ? 'Lihat Review' : 'Mulai Review'}
                            </Link>
                            {row.file_url && (
                              <a href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/papers/${row.file_url}`}
                                target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors w-full">
                                <ExternalLink className="w-3.5 h-3.5" /> PDF Abstrak
                              </a>
                            )}
                            {row.full_paper_url && (
                              <a href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/papers/${row.full_paper_url}`}
                                target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-purple-100 text-purple-700 hover:bg-purple-200 transition-colors w-full mt-1">
                                <ExternalLink className="w-3.5 h-3.5" /> Full Paper
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {papers?.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-6 py-16 text-center">
                        <FileText className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                        <p className="text-slate-400 font-medium">Belum ada abstrak yang disubmit untuk bidang ini.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
