import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import ReviewFormClient from './ReviewFormClient'

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params
  const supabase = await createClient()

  // 1. Cek Autentikasi
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/reviewer/login')

  // 2. Cek Akses Reviewer berdasarkan Email
  const REVIEWER_EMAILS = ['asdi@tin2026.com', 'isna@tin2026.com', 'asni@tin2026.com', 'paperadmin@tin2026.com']
  if (!REVIEWER_EMAILS.includes(user.email!)) {
    redirect('/')
  }

  // 3. Ambil Profil Opsional Reviewer
  const { data: reviewerProfile } = await supabase
    .from('users')
    .select('full_name, institution')
    .eq('id', user.id)
    .maybeSingle()

  // 3. Ambil Data Abstrak/Paper yang akan direview
  const { data: rawPaper, error: paperError } = await supabase
    .from('papers')
    .select('*')
    .eq('id', resolvedParams.id)
    .single()

  if (!rawPaper) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Abstrak Tidak Ditemukan</h1>
        <p className="text-slate-500 mb-2">ID: {resolvedParams.id}</p>
        <p className="text-red-500 mb-6 text-sm">Detail Error: {paperError?.message || 'Tidak ada data'}</p>
        <p className="text-slate-500 mb-6">Mungkin telah dihapus atau ID tidak valid.</p>
        <Link href="/reviewer/dashboard" className="text-indigo-600 font-bold hover:underline">
          &larr; Kembali ke Dashboard
        </Link>
      </div>
    )
  }

  // 4. Ambil Profil Author
  let paper = rawPaper
  const { data: evtUser } = await supabase.from('users').select('*').eq('id', paper.user_id).maybeSingle()
  const { data: cfpUser } = await supabase.from('cfp_users').select('*').eq('id', paper.user_id).maybeSingle()
  paper = {
    ...paper,
    user: evtUser || cfpUser
  }

  // Cek apakah reviewer berhak mereview (sudah ada lock ke reviewer ini atau reviewer_id masih null/bebas)
  if (paper.reviewer_id && paper.reviewer_id !== user.id) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <h1 className="text-xl font-bold text-slate-800 mb-2">Akses Ditolak</h1>
        <p className="text-slate-500 mb-6">Artikel ini telah ditugaskan ke reviewer lain.</p>
        <Link href="/reviewer/dashboard" className="text-indigo-600 font-bold hover:underline">
          &larr; Kembali ke Dashboard
        </Link>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-100/50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/reviewer/dashboard" className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Dashboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2">Instrumen Penilaian</h1>
          <p className="text-slate-500">TIN 2026 - Formulir Evaluasi *Peer-Review*</p>
        </div>

        {/* Client Component untuk Form Aktif */}
        <ReviewFormClient 
          paper={paper} 
          reviewerName={reviewerProfile?.full_name || user.email}
          reviewerInstitution={reviewerProfile?.institution || '-'}
          reviewerId={user.id}
        />

      </div>
    </main>
  )
}
